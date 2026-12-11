
const mongoose = require("mongoose");
const Token = require("../models/Token");
const Service = require("../models/Service");
require("../models/Counter");

const { emitToOrganization, emitToUser } = require("../utils/socket");
const logger = require("../config/logger");
const { createNotification } = require("../services/notificationService");

// Resolve organization based on logged-in user's role
const getOrganizationId = (req, requestedOrganizationId) => {
    if (req.user.role === "super_admin") {
        return requestedOrganizationId || null;
    }

    return req.user.organization
        ? req.user.organization.toString()
        : null;
};

// Validate MongoDB ObjectId
const isValidId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Send notification only to registered customers
const notifyRegisteredCustomer = async (token, organizationId, details) => {
    if (!token.customer) return;

    const event = {
        type: details.eventType,
        tokenId: token._id,
        tokenNumber: token.tokenNumber,
        status: details.status
    };

    emitToUser(token.customer, "token:status", event);

    await createNotification({
        recipient: token.customer,
        organization: organizationId,
        title: details.title,
        message: details.message,
        type: details.notificationType,
        token: token._id
    });
};

// Recalculate queue positions and estimated waiting times
const updateQueuePositions = async (organizationId, serviceId) => {
    const waitingTokens = await Token.find({
        organization: organizationId,
        service: serviceId,
        status: "waiting"
    }).sort({ issuedAt: 1 });

    const service = await Service.findOne({
        _id: serviceId,
        organization: organizationId
    });

    const averageTime = service?.averageServiceTime || 5;

    const updates = waitingTokens.map((token, index) => ({
        updateOne: {
            filter: { _id: token._id },
            update: {
                $set: {
                    queuePosition: index + 1,
                    estimatedWaitTime: index * averageTime
                }
            }
        }
    }));

    if (updates.length > 0) {
        await Token.bulkWrite(updates);
    }
};

// Validate service
const validateService = async (organizationId, serviceId) => {
    return Service.findOne({
        _id: serviceId,
        organization: organizationId,
        isActive: true
    });
};

// Staff calls the next customer
const callNextCustomer = async (req, res) => {
    try {
        const { serviceId } = req.body;

        const organizationId = getOrganizationId(
            req,
            req.body.organizationId
        );

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        if (!isValidId(organizationId) || !isValidId(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization or service ID."
            });
        }

        const service = await validateService(organizationId, serviceId);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found in this organization."
            });
        }

        const nextToken = await Token.findOneAndUpdate(
            {
                organization: organizationId,
                service: serviceId,
                status: "waiting"
            },
            {
                $set: {
                    status: "called",
                    calledAt: new Date()
                }
            },
            {
                new: true,
                sort: { issuedAt: 1 }
            }
        );

        if (!nextToken) {
            return res.status(404).json({
                success: false,
                message: "No customers are waiting in this queue."
            });
        }

        await updateQueuePositions(organizationId, serviceId);

        const statusEvent = {
            type: "token:called",
            tokenId: nextToken._id,
            tokenNumber: nextToken.tokenNumber,
            customerName: nextToken.walkInCustomer?.name || null,
            status: "called",
            queuePosition: nextToken.queuePosition
        };

        emitToOrganization(organizationId, "queue:updated", statusEvent);

        await notifyRegisteredCustomer(nextToken, organizationId, {
            eventType: "token:called",
            status: "called",
            title: "Your turn is approaching",
            message: `Token ${nextToken.tokenNumber} has been called. Please proceed to the service counter.`,
            notificationType: "token_called"
        });

        logger.info("Next queue customer called", {
            tokenId: nextToken._id.toString(),
            organizationId: organizationId.toString()
        });

        return res.status(200).json({
            success: true,
            message: "Next customer called successfully.",
            token: {
                id: nextToken._id,
                tokenNumber: nextToken.tokenNumber,
                customerName: nextToken.walkInCustomer?.name || null,
                status: nextToken.status,
                queuePosition: nextToken.queuePosition
            }
        });
    } catch (error) {
        logger.error("Call next failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to call next customer."
        });
    }
};

// Staff starts serving a customer
const startServing = async (req, res) => {
    try {
        const { tokenId } = req.params;

        if (!isValidId(tokenId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid token ID."
            });
        }

        const filter = {
            _id: tokenId,
            status: "called"
        };

        if (req.user.role !== "super_admin") {
            const organizationId = getOrganizationId(req);

            if (!organizationId) {
                return res.status(403).json({
                    success: false,
                    message: "You are not assigned to an organization."
                });
            }

            filter.organization = organizationId;
        }

        const token = await Token.findOneAndUpdate(
            filter,
            {
                $set: {
                    status: "serving",
                    startedAt: new Date()
                }
            },
            { new: true }
        );

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Called token not found."
            });
        }

        const statusEvent = {
            type: "token:serving",
            tokenId: token._id,
            tokenNumber: token.tokenNumber,
            customerName: token.walkInCustomer?.name || null,
            status: "serving"
        };

        emitToOrganization(token.organization, "queue:updated", statusEvent);

        await notifyRegisteredCustomer(token, token.organization, {
            eventType: "token:serving",
            status: "serving",
            title: "Service started",
            message: `Your token ${token.tokenNumber} is now being served.`,
            notificationType: "token_serving"
        });

        logger.info("Queue service started", {
            tokenId: token._id.toString()
        });

        return res.status(200).json({
            success: true,
            message: "Customer service started successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                customerName: token.walkInCustomer?.name || null,
                status: token.status,
                startedAt: token.startedAt
            }
        });
    } catch (error) {
        logger.error("Start serving failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to start customer service."
        });
    }
};

// Staff completes customer service
const completeService = async (req, res) => {
    try {
        const { tokenId } = req.params;

        if (!isValidId(tokenId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid token ID."
            });
        }

        const filter = {
            _id: tokenId,
            status: "serving"
        };

        if (req.user.role !== "super_admin") {
            const organizationId = getOrganizationId(req);

            if (!organizationId) {
                return res.status(403).json({
                    success: false,
                    message: "You are not assigned to an organization."
                });
            }

            filter.organization = organizationId;
        }

        const token = await Token.findOneAndUpdate(
            filter,
            {
                $set: {
                    status: "completed",
                    completedAt: new Date()
                }
            },
            { new: true }
        );

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Serving token not found."
            });
        }

        await updateQueuePositions(token.organization, token.service);

        const statusEvent = {
            type: "token:completed",
            tokenId: token._id,
            tokenNumber: token.tokenNumber,
            customerName: token.walkInCustomer?.name || null,
            status: "completed"
        };

        emitToOrganization(token.organization, "queue:updated", statusEvent);

        await notifyRegisteredCustomer(token, token.organization, {
            eventType: "token:completed",
            status: "completed",
            title: "Service completed",
            message: `Your token ${token.tokenNumber} has been completed.`,
            notificationType: "token_completed"
        });

        logger.info("Queue service completed", {
            tokenId: token._id.toString()
        });

        return res.status(200).json({
            success: true,
            message: "Customer service completed successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                customerName: token.walkInCustomer?.name || null,
                status: token.status,
                completedAt: token.completedAt
            }
        });
    } catch (error) {
        logger.error("Complete service failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to complete customer service."
        });
    }
};

// Retrieve authenticated queue
const getQueue = async (req, res) => {
    try {
        const { serviceId } = req.query;

        const organizationId = getOrganizationId(
            req,
            req.query.organizationId
        );

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        if (!isValidId(organizationId) || !isValidId(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization or service ID."
            });
        }

        const service = await validateService(organizationId, serviceId);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found in this organization."
            });
        }

        const tokens = await Token.find({
            organization: organizationId,
            service: serviceId,
            status: mongoose.trusted({
                $in: ["waiting", "called", "serving"]
            })
        })
            .populate("customer", "name email")
            .sort({ issuedAt: 1 });

        const formattedQueue = tokens.map((token) => {
            const item = token.toObject();

            item.customerName =
                item.customer?.name ||
                item.walkInCustomer?.name ||
                "Customer";

            return item;
        });

        return res.status(200).json({
            success: true,
            count: formattedQueue.length,
            queue: formattedQueue
        });
    } catch (error) {
        logger.error("Get queue failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve queue."
        });
    }
};

// Public queue display for TV and waiting-room screens
const getPublicQueueDisplay = async (req, res) => {
    try {
        const { organizationId, serviceId } = req.params;

        if (!isValidId(organizationId) || !isValidId(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization or service ID."
            });
        }

        const service = await Service.findOne({
            _id: serviceId,
            organization: organizationId,
            isActive: true
        }).populate("organization", "name");

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        const tokens = await Token.find({
            organization: organizationId,
            service: serviceId,
            status: mongoose.trusted({
                $in: ["waiting", "called", "serving"]
            })
        })
            .populate("counter", "name")
            .sort({ issuedAt: 1, _id: 1 })
            .lean();

        const serving = tokens.filter(
            token => token.status === "serving"
        );

        const called = tokens.filter(
            token => token.status === "called"
        );

        const waiting = tokens.filter(
            token => token.status === "waiting"
        );

        const averageTime = service.averageServiceTime || 5;

        return res.status(200).json({
            success: true,
            display: {
                organizationName: service.organization?.name || "QUEueless",
                serviceName: service.name,

                currentServing: serving.length
                    ? {
                        tokenNumber: serving[0].tokenNumber,
                        counterName: serving[0].counter?.name || ""
                    }
                    : null,

                calledToken: called.length
                    ? {
                        tokenNumber: called[0].tokenNumber,
                        counterName: called[0].counter?.name || ""
                    }
                    : null,

                nextTokens: waiting.slice(0, 5).map((token, index) => ({
                    tokenNumber: token.tokenNumber,
                    queuePosition: index + 1,
                    estimatedWaitTime: index * averageTime
                })),

                waitingCount: waiting.length,
                averageServiceTime: averageTime,
                updatedAt: new Date()
            }
        });
    } catch (error) {
        logger.error("Public queue display error", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to load public queue display."
        });
    }
};

module.exports = {
    callNextCustomer,
    startServing,
    completeService,
    getQueue,
    getPublicQueueDisplay
};
