const Organization = require("../models/Organization");

// Get all active organizations
const getOrganizations = async (req, res) => {
    try {
        const organizations = await Organization.find({
            isActive: true
        }).select("name organizationType address");

        return res.status(200).json({
            success: true,
            count: organizations.length,
            organizations
        });
    } catch (error) {
        console.error("Get Organizations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve organizations."
        });
    }
};

module.exports = { getOrganizations };
