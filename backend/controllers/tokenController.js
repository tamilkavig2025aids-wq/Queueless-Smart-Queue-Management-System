
const Token = require("../models/Token");
const Service = require("../models/Service");
const Organization = require("../models/Organization");
const { emitToOrganization, emitToUser } = require("../utils/socket");
const logger = require("../config/logger");
const { createNotification } = require("../services/notificationService");

const {
    generateTokenNumber
} = require("../services/tokenService");

// Resolve organization for the logged-in user
const getOrganizationId = (req, requestedOrganizationId) => {
    if (req.user.role === "super_admin") {
        return requestedOrganizationId || null;
    }

    return req.user.organization
        ? req.user.organization.toString()
        : null;
};

// Customer generates their own token
const createToken = async (req, res) => {
    try {
        const { organizationId, serviceId } = req.body;

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        const organization = await Organization.findOne({
            _id: organizationId,
            isActive: true
        });

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization not found or inactive."
            });
        }

        const service = await Service.findOne({
            _id: serviceId,
            organization: organizationId,
            isActive: true
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found or inactive."
            });
        }

        const tokenNumber = await generateTokenNumber(
            organizationId,
            serviceId
        );

        const waitingCount = await Token.countDocuments({
            organization: organizationId,
            service: serviceId,
            status: "waiting"
        });

        const token = await Token.create({
            tokenNumber,
            customer: req.user._id,
            organization: organizationId,
            service: serviceId,
            queuePosition: waitingCount + 1,
            estimatedWaitTime:
                waitingCount * (service.averageServiceTime || 5)
        });

        const queueEvent = {
            type: "token:created",
            tokenId: token._id,
            tokenNumber: token.tokenNumber,
            status: token.status,
            queuePosition: token.queuePosition,
            estimatedWaitTime: token.estimatedWaitTime
        };

        emitToOrganization(organizationId, "queue:updated", queueEvent);

        await createNotification({
            recipient: req.user._id,
            organization: organizationId,
            title: "Queue token generated",
            message: `Your token ${token.tokenNumber} is ready. Current queue position: ${token.queuePosition}.`,
            type: "token_created",
            token: token._id
        });

        logger.info("Queue token created", {
            tokenId: token._id.toString(),
            organizationId: organizationId.toString(),
            customerId: req.user._id.toString()
        });

        return res.status(201).json({
            success: true,
            message: "Queue token generated successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                queuePosition: token.queuePosition,
                estimatedWaitTime: token.estimatedWaitTime,
                status: token.status
            }
        });
    } catch (error) {
        logger.error("Create token failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to generate queue token."
        });
    }
};

// Staff registers a walk-in customer without an account
const createWalkInToken = async (req, res) => {
    try {
        const { serviceId, customerName, phone } = req.body;

        const organizationId = getOrganizationId(
            req,
            req.body.organizationId
        );

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization and service are required."
            });
        }

        if (req.user.role !== "super_admin" && !req.user.organization) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to an organization."
            });
        }

        const organization = await Organization.findOne({
            _id: organizationId,
            isActive: true
        });

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization not found or inactive."
            });
        }

        const service = await Service.findOne({
            _id: serviceId,
            organization: organizationId,
            isActive: true
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found or inactive."
            });
        }

        const tokenNumber = await generateTokenNumber(
            organizationId,
            serviceId
        );

        const waitingCount = await Token.countDocuments({
            organization: organizationId,
            service: serviceId,
            status: "waiting"
        });

        const averageTime = service.averageServiceTime || 5;

        const token = await Token.create({
            tokenNumber,
            customer: null,
            walkInCustomer: {
                name: customerName,
                phone: phone || null
            },
            organization: organizationId,
            service: serviceId,
            queuePosition: waitingCount + 1,
            estimatedWaitTime: waitingCount * averageTime
        });

        const queueEvent = {
            type: "token:created",
            tokenId: token._id,
            tokenNumber: token.tokenNumber,
            customerName: customerName,
            status: token.status,
            queuePosition: token.queuePosition,
            estimatedWaitTime: token.estimatedWaitTime
        };

        emitToOrganization(organizationId, "queue:updated", queueEvent);

        logger.info("Walk-in queue token created", {
            tokenId: token._id.toString(),
            organizationId: organizationId.toString(),
            staffId: req.user._id.toString()
        });

        return res.status(201).json({
            success: true,
            message: "Walk-in customer token generated successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                customerName: customerName,
                phone: phone || null,
                queuePosition: token.queuePosition,
                estimatedWaitTime: token.estimatedWaitTime,
                status: token.status
            }
        });
    } catch (error) {
        logger.error("Walk-in token creation failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to generate walk-in customer token."
        });
    }
};

// Customer views their own tokens
const getMyTokens = async (req, res) => {
    try {
        const tokens = await Token.find({
            customer: req.user._id
        })
            .populate("organization", "name organizationType address")
            .populate("service", "name averageServiceTime")
            .sort({ issuedAt: -1 });

        return res.status(200).json({
            success: true,
            count: tokens.length,
            tokens
        });
    } catch (error) {
        logger.error("Get my tokens failed", {
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your tokens."
        });
    }
};

module.exports = {
    createToken,
    createWalkInToken,
    getMyTokens
};
