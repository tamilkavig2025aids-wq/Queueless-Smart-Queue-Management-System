
const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        organizationType: {
            type: String,
            enum: [
                "college",
                "hospital",
                "bank",
                "government",
                "other"
            ],
            default: "other"
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            default: null
        },

        phone: {
            type: String,
            trim: true,
            default: null
        },

        address: {
            type: String,
            trim: true,
            default: ""
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Organization",
    organizationSchema
);
