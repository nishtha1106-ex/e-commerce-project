
import express from "express";

import { createProduct, getProducts, getProductById, updateProduct, deleteProduct } from "../controllers/productController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

import { validate } from "../middlewares/validateMiddleware.js";

import { createProductSchema, updateProductSchema } from "../validators/productValidator.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", protect, authorize("SELLER", "ADMIN"), validate(createProductSchema), createProduct);
router.put("/:id", protect, authorize("SELLER", "ADMIN"), validate(updateProductSchema), updateProduct);
router.delete("/:id", protect, authorize("SELLER", "ADMIN"), deleteProduct);

export default router;
