
const TokenSequence = require("../models/TokenSequence");

// Generate the next token number for an organization and service
const generateTokenNumber = async (organizationId, serviceId) => {
    const sequence = await TokenSequence.findOneAndUpdate(
        {
            organization: organizationId,
            service: serviceId
        },
        {
            $inc: { sequence: 1 }
        },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
        }
    );

    const tokenNumber = `Q${String(sequence.sequence).padStart(3, "0")}`;

    return tokenNumber;
};

module.exports = {
    generateTokenNumber
};
