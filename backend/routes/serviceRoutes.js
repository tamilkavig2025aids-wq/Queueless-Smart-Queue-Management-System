const express = require("express");
const router = express.Router();

const {
    getServicesByOrganization,
    createService,
    updateService
} = require("../controllers/serviceController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateRequest
} = require("../middleware/validateRequest");

// Existing public API - customer service selection
router.get("/", getServicesByOrganization);

// Create service
router.post(
    "/",
    protect,
    authorizeRoles("super_admin", "org_admin"),
    validateRequest("createService"),
    createService
);

// Update or activate/deactivate service
router.patch(
    "/:serviceId",
    protect,
    authorizeRoles("super_admin", "org_admin"),
    validateRequest("updateService"),
    updateService
);

module.exports = router;
