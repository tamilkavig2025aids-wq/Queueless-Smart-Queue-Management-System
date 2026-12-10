const mongoose = require('mongoose');
const Token = require('../models/Token');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const logger = require('../config/logger');

const uploadTokenAttachment = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.tokenId)) {
      return res.status(400).json({ success: false, message: 'Invalid token ID.' });
    }
    if (!req.file) return res.status(400).json({ success: false, message: 'Please select a file.' });
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({ success: false, message: 'File storage is not configured yet. Add Cloudinary credentials to backend/.env.' });
    }

    const token = await Token.findOne({ _id: req.params.tokenId, customer: req.user._id });
    if (!token) return res.status(404).json({ success: false, message: 'Your queue token was not found.' });
    if (token.status !== 'waiting') {
      return res.status(400).json({ success: false, message: 'Attachments can only be added while the token is waiting.' });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder: 'queueless/token-attachments',
        resource_type: 'auto',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf']
      }, (error, result) => error ? reject(error) : resolve(result));
      stream.end(req.file.buffer);
    });

    if (token.attachment?.publicId) {
      await cloudinary.uploader.destroy(token.attachment.publicId, { resource_type: token.attachment.resourceType || 'image' }).catch(() => {});
    }
    token.attachment = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      resourceType: uploadResult.resource_type,
      originalName: req.file.originalname
    };
    await token.save();

    return res.status(200).json({
      success: true,
      message: 'File uploaded successfully.',
      attachment: token.attachment
    });
  } catch (error) {
    logger.error('Cloudinary upload failed', { message: error.message });
    next(error);
  }
};

module.exports = { uploadTokenAttachment };
