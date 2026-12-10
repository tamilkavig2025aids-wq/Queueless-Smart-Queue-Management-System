
const express = require("express");
const rateLimit = require("express-rate-limit");
const { validateRequest } = require("../middleware/validateRequest");

const {
    registerUser,
    loginUser,
    logoutUser
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many login attempts. Please try again later." }
});

// Customer registration
router.post("/register", authLimiter, validateRequest("register"), registerUser);

// User login
router.post("/login", authLimiter, validateRequest("login"), loginUser);

// User logout
router.post("/logout", logoutUser);

// Protected profile API
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authenticated user profile",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            organization: req.user.organization
                ? req.user.organization.toString()
                : null
        }
    });
});

module.exports = router;
