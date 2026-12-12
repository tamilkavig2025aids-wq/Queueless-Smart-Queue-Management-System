const { z } = require("zod");

const objectId = z.string().regex(
    /^[a-f\d]{24}$/i,
    "Invalid ID"
);

const organizationType = z.enum([
    "college",
    "hospital",
    "bank",
    "government",
    "other"
]);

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
    }).strict(),

    // Organization management
    createOrganization: z.object({
        name: z.string().trim().min(2).max(120),
        organizationType: organizationType.optional(),
        email: z.string().trim().email().max(254).nullable().optional(),
        phone: z.string().trim().max(20).nullable().optional(),
        address: z.string().trim().max(300).optional()
    }).strict(),

    updateOrganization: z.object({
        name: z.string().trim().min(2).max(120).optional(),
        organizationType: organizationType.optional(),
        email: z.string().trim().email().max(254).nullable().optional(),
        phone: z.string().trim().max(20).nullable().optional(),
        address: z.string().trim().max(300).optional(),
        isActive: z.boolean().optional()
    }).strict().refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required."
    ),

    // Service management
    createService: z.object({
        organizationId: objectId,
        name: z.string().trim().min(2).max(120),
        description: z.string().trim().max(500).optional(),
        averageServiceTime: z.number().int().min(1).max(240).optional()
    }).strict(),

    updateService: z.object({
        name: z.string().trim().min(2).max(120).optional(),
        description: z.string().trim().max(500).optional(),
        averageServiceTime: z.number().int().min(1).max(240).optional(),
        isActive: z.boolean().optional()
    }).strict().refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required."
    )
};

const validateRequest = (schemaName) => (req, res, next) => {
    const schema = schemas[schemaName];

    if (!schema) {
        return next(
            new Error("Request validation schema not found")
        );
    }

    const result = schema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Please check the submitted information.",
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message
            }))
        });
    }

    req.body = result.data;
    next();
};

module.exports = {
    validateRequest,
    objectId
};
