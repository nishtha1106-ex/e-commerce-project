import Joi from "joi";

export const createProductSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().min(5).required(),
    price: Joi.number().positive().required(),
    stock: Joi.number().integer().min(0).required(),
    category: Joi.string().hex().length(24).required(),
    images: Joi.array().items(Joi.string()).optional()
});

export const updateProductSchema = Joi.object({
    name: Joi.string().min(2).max(100),
    description: Joi.string().min(5),
    price: Joi.number().positive(),
    stock: Joi.number().integer().min(0),
    category: Joi.string().hex().length(24),
    images: Joi.array().items(Joi.string())
}).min(1);