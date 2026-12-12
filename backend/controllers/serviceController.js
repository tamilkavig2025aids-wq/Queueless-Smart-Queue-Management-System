const mongoose = require("mongoose");
const Service = require("../models/Service");
const Organization = require("../models/Organization");

// Check whether the logged-in user can manage this organization
const canManageOrganization = (user, organizationId) => {
    if (user.role === "super_admin") {
        return true;
    }

    if (user.role === "org_admin") {
        return (
            user.organization &&
            user.organization.toString() === organizationId.toString()
        );
    }

    return false;
};

// Get active services for an active organization
const getServicesByOrganization = async (req, res) => {
    try {
        const { organizationId } = req.query;

        if (
            !organizationId ||
            !mongoose.Types.ObjectId.isValid(organizationId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization ID."
            });
        }

        const organization = await Organization.findOne({
            _id: organizationId,
            isActive: true
        }).select("_id");

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization not found or inactive."
            });
        }

        const services = await Service.find({
            organization: organization._id,
            isActive: true
        }).select("name description averageServiceTime organization");

        return res.status(200).json({
            success: true,
            count: services.length,
            services
        });

    } catch (error) {
        console.error("Get Services Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve services."
        });
    }
};

// Create a service
const createService = async (req, res) => {
    try {
        const {
            organizationId,
            name,
            description,
            averageServiceTime
        } = req.body;

        const organization = await Organization.findById(organizationId);

        if (!organization || !organization.isActive) {
            return res.status(404).json({
                success: false,
                message: "Organization not found or inactive."
            });
        }

        if (!canManageOrganization(req.user, organizationId)) {
            return res.status(403).json({
                success: false,
                message: "You cannot manage services for this organization."
            });
        }

        const service = await Service.create({
            name,
            description,
            averageServiceTime,
            organization: organizationId
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully.",
            service
        });

    } catch (error) {
        console.error("Create Service Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create service."
        });
    }
};

// Update service details or active status
const updateService = async (req, res) => {
    try {
        const { serviceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID."
            });
        }

        const service = await Service.findById(serviceId);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        if (!canManageOrganization(req.user, service.organization)) {
            return res.status(403).json({
                success: false,
                message: "You cannot manage this service."
            });
        }

        const allowedFields = [
            "name",
            "description",
            "averageServiceTime",
            "isActive"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                service[field] = req.body[field];
            }
        });

        await service.save();

        return res.status(200).json({
            success: true,
            message: "Service updated successfully.",
            service
        });

    } catch (error) {
        console.error("Update Service Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update service."
        });
    }
};

module.exports = {
    getServicesByOrganization,
    createService,
    updateService
};
