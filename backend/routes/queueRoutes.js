
const express = require("express");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    callNextCustomer,
    startServing,
    completeService,
    getQueue,
    getPublicQueueDisplay
} = require("../controllers/queueController");

// Staff calls the next customer
router.post(
    "/call-next",
    protect,
    authorizeRoles("staff", "org_admin", "super_admin"),
    validateRequest("callNext"),
    callNextCustomer
);

// Staff starts serving
router.patch(
    "/:tokenId/start",
    protect,
    authorizeRoles("staff", "org_admin", "super_admin"),
    startServing
);

// Staff completes service
router.patch(
    "/:tokenId/complete",
    protect,
    authorizeRoles("staff", "org_admin", "super_admin"),
    completeService
);
// Public digital queue display (no login required)
router.get(
    "/display/:organizationId/:serviceId",
    getPublicQueueDisplay
);
// Staff views the queue
router.get(
    "/",
    protect,
    authorizeRoles("staff", "org_admin", "super_admin"),
    getQueue
);

module.exports = router;
