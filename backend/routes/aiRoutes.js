const express = require('express');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { aiLimiter, summarizeQueue } = require('../controllers/aiController');
const router = express.Router();
router.post('/assistant', protect, authorizeRoles('customer', 'staff', 'org_admin', 'super_admin'), aiLimiter, summarizeQueue);
module.exports = router;
