
require("dotenv").config();

const mongoose = require("mongoose");

const Organization = require("./models/Organization");
const Service = require("./models/Service");

const createTestData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "QUEueless"
        });

        console.log("Connected to QUEueless database.");

        // Find or create test organization
        let organization = await Organization.findOne({
            name: "QUEueless City Hospital"
        });

        if (!organization) {
            organization = await Organization.create({
                name: "QUEueless City Hospital",
                organizationType: "hospital",
                email: "hospital@queueless.test",
                address: "Coimbatore, Tamil Nadu"
            });
        }

        // Find or create test service
        let service = await Service.findOne({
            name: "General Consultation",
            organization: organization._id
        });

        if (!service) {
            service = await Service.create({
                name: "General Consultation",
                description: "General hospital consultation",
                organization: organization._id,
                averageServiceTime: 10
            });
        }

        console.log("\nTest data ready!");
        console.log("Organization ID:", organization._id.toString());
        console.log("Service ID:", service._id.toString());

    } catch (error) {
        console.error("Test data creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createTestData();
