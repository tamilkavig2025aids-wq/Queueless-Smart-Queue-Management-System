
const mongoose = require("mongoose");

mongoose.set("sanitizeFilter", true);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "QUEueless"
        });

        console.log("MongoDB connected successfully!");
        console.log("Database: QUEueless");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
