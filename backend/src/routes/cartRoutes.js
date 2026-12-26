
import express from "express";

import { addToCart, getCart, updateCartQuantity, removeFromCart, clearCart } from "../controllers/cartController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("CUSTOMER"));

router.post("/add", addToCart);
router.get("/", getCart);
router.put("/update/:itemId", updateCartQuantity);
router.delete("/remove/:itemId", removeFromCart);
router.delete("/clear", clearCart);

export default router;
