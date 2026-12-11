
const mongoose = require("mongoose");
const Service = require("../models/Service");
const Organization = require("../models/Organization");

// Get active services for an active organization
const getServicesByOrganization = async (req, res) => {
    try {
        const { organizationId } = req.query;

        if (!organizationId ||
            !mongoose.Types.ObjectId.isValid(organizationId)) {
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

module.exports = { getServicesByOrganization };
