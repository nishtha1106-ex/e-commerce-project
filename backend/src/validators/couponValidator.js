import Joi from "joi";

export const createCouponSchema = Joi.object({
    code: Joi.string().trim().uppercase().min(3).max(20).required(),
    discountType: Joi.string()
        .valid("PERCENTAGE", "FIXED")
        .required(),
    discountValue: Joi.number().positive().required(),
    minPurchase: Joi.number().min(0).default(0),
    maxDiscount: Joi.number().positive().allow(null),
    expiresAt: Joi.date().greater("now").required(),
    usageLimit: Joi.number().integer().positive().allow(null),
    perCustomerLimit: Joi.number().integer().positive().default(1)
});