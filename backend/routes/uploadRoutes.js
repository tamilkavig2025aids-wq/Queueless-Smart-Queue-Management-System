const express = require('express');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const { uploadTokenAttachment } = require('../controllers/uploadController');
const router = express.Router();

router.post('/token/:tokenId', protect, authorizeRoles('customer'), upload.single('file'), uploadTokenAttachment);
module.exports = router;
