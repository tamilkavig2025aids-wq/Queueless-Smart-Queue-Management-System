
const mongoose = require("mongoose");

const tokenSequenceSchema = new mongoose.Schema(
    {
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

        sequence: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

// One independent sequence for each organization's service
tokenSequenceSchema.index(
    { organization: 1, service: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "TokenSequence",
    tokenSequenceSchema
);
