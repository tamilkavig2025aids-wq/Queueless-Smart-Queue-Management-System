const Notification = require('../models/Notification');
const { emitToUser } = require('../utils/socket');
const logger = require('../config/logger');

const createNotification = async ({ recipient, organization, title, message, type, token }) => {
  if (!recipient) return null;
  try {
    const notification = await Notification.create({ recipient, organization, title, message, type, token });
    emitToUser(recipient, 'notification:new', notification);
    return notification;
  } catch (error) {
    logger.error('Notification could not be saved', { message: error.message });
    return null;
  }
};

module.exports = { createNotification };
