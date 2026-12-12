const mongoose = require("mongoose");
const Organization = require("../models/Organization");

// Get all active organizations (existing customer API)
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

// Create an organization (Super Admin only)
const createOrganization = async (req, res) => {
    try {
        const {
            name,
            organizationType,
            email,
            phone,
            address
        } = req.body;

        const organization = await Organization.create({
            name,
            organizationType,
            email,
            phone,
            address
        });

        return res.status(201).json({
            success: true,
            message: "Organization created successfully.",
            organization
        });
    } catch (error) {
        console.error("Create Organization Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create organization."
        });
    }
};

// Update an organization (Super Admin only)
const updateOrganization = async (req, res) => {
    try {
        const { organizationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(organizationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid organization ID."
            });
        }

        const allowedFields = [
    "name",
    "organizationType",
    "email",
    "phone",
    "address",
    "isActive"
];

const updateData = {};

allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
    }
});

const organization = await Organization.findByIdAndUpdate(
    organizationId,
    { $set: updateData },
    {
        new: true,
        runValidators: true
    }
);

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Organization updated successfully.",
            organization
        });
    } catch (error) {
        console.error("Update Organization Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update organization."
        });
    }
};

module.exports = {
    getOrganizations,
    createOrganization,
    updateOrganization
};
