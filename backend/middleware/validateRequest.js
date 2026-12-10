const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');
const schemas = {
  register: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(128)
  }).strict(),
  login: z.object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(128)
  }).strict(),
  createToken: z.object({
    organizationId: objectId,
    serviceId: objectId
  }).strict(),
  createWalkInToken: z.object({
    serviceId: objectId,
    organizationId: objectId.optional(),
    customerName: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(20).optional().or(z.literal(""))
}).strict(),
  callNext: z.object({
    serviceId: objectId,
    organizationId: objectId.optional()
  }).strict()
};

const validateRequest = (schemaName) => (req, res, next) => {
  const schema = schemas[schemaName];
  if (!schema) return next(new Error('Request validation schema not found'));
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Please check the submitted information.',
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
  }
  req.body = result.data;
  next();
};

module.exports = { validateRequest, objectId };
