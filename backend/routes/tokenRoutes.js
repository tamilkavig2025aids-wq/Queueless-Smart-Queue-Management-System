
const express = require("express");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createToken,
    createWalkInToken,
    getMyTokens,
    trackToken
} = require("../controllers/tokenController");

// Registered customer generates a token
router.post(
    "/",
    protect,
    authorizeRoles("customer"),
    validateRequest("createToken"),
    createToken
);

// Staff registers a walk-in customer
router.post(
    "/walk-in",
    protect,
    authorizeRoles("staff", "org_admin", "super_admin"),
    validateRequest("createWalkInToken"),
    createWalkInToken
);

// Customer views their own tokens
router.get(
    "/my-tokens",
    protect,
    authorizeRoles("customer"),
    getMyTokens
);
// Public QR token tracking - no login required
router.get("/track/:trackingCode", trackToken);

module.exports = router;
