
const mongoose = require("mongoose");
const crypto = require("crypto");

const tokenSchema = new mongoose.Schema(
    {
        tokenNumber: {
            type: String,
            required: true,
            trim: true
        },

        // Secure public tracking code for QR-based tracking.
        trackingCode: {
            type: String,
            unique: true,
            sparse: true,
            select: false,
            default: () => crypto.randomBytes(24).toString("hex")
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        walkInCustomer: {
            name: {
                type: String,
                trim: true,
                maxlength: 80,
                default: null
            },
            phone: {
                type: String,
                trim: true,
                maxlength: 20,
                default: null
            }
        },

        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        counter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Counter",
            default: null
        },

        status: {
            type: String,
            enum: [
                "waiting",
                "called",
                "serving",
                "completed",
                "cancelled",
                "skipped"
            ],
            default: "waiting"
        },

        queuePosition: {
            type: Number,
            min: 1,
            default: null
        },

        estimatedWaitTime: {
            type: Number,
            min: 0,
            default: 0
        },

        issuedAt: {
            type: Date,
            default: Date.now
        },

        calledAt: {
            type: Date,
            default: null
        },

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        },

        attachment: {
            url: { type: String, default: null },
            publicId: { type: String, default: null },
            resourceType: { type: String, default: null },
            originalName: { type: String, default: null }
        }
    },
    {
        timestamps: true
    }
);

tokenSchema.index({
    organization: 1,
    service: 1,
    status: 1,
    issuedAt: 1
});

module.exports = mongoose.model("Token", tokenSchema);
