let ioInstance;

const setIO = (io) => { ioInstance = io; };
const getIO = () => ioInstance;
const emitToUser = (userId, event, payload) => {
  if (ioInstance && userId) ioInstance.to(`user:${userId}`).emit(event, payload);
};
const emitToOrganization = (organizationId, event, payload) => {
  if (ioInstance && organizationId) ioInstance.to(`organization:${organizationId}`).emit(event, payload);
};

module.exports = { setIO, getIO, emitToUser, emitToOrganization };
