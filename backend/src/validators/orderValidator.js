import Joi from "joi";

export const placeOrderSchema = Joi.object({
    deliveryAddress: Joi.object({
        fullName: Joi.string().min(2).required(),
        phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
        address: Joi.string().min(5).required(),
        city: Joi.string().required(),
        state: Joi.string().required(),
        pincode: Joi.string().pattern(/^[0-9]{6}$/).required()
    }).required(),

    couponCode: Joi.string().uppercase().trim().optional()
});