const express = require("express");
const router = express.Router();

const {
    getOrganizations,
    createOrganization,
    updateOrganization
} = require("../controllers/organizationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateRequest
} = require("../middleware/validateRequest");

// Existing public API
router.get("/", getOrganizations);

// Super Admin management APIs
router.post(
    "/",
    protect,
    authorizeRoles("super_admin"),
    validateRequest("createOrganization"),
    createOrganization
);

router.patch(
    "/:organizationId",
    protect,
    authorizeRoles("super_admin"),
    validateRequest("updateOrganization"),
    updateOrganization
);

module.exports = router;
