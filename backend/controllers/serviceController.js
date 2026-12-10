const Service = require("../models/Service");

// Get active services for a selected organization
const getServicesByOrganization = async (req, res) => {
    try {
        const { organizationId } = req.query;

        if (!organizationId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID is required."
            });
        }

        const services = await Service.find({
            organization: organizationId,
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
