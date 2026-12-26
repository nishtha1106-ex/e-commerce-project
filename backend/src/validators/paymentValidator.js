import Joi from "joi";

export const createPaymentSchema = Joi.object({
    orderId: Joi.string().hex().length(24).required(),
    paymentMethod: Joi.string()
        .valid("CARD", "UPI", "COD")
        .required(),
    idempotencyKey: Joi.string().min(10).max(100).required()
});

export const verifyPaymentSchema = Joi.object({
    paymentId: Joi.string().hex().length(24).required(),
    success: Joi.boolean().required()
});