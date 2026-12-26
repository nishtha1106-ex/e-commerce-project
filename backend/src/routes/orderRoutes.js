import express from "express";

import { placeOrder, getMyOrders, getAllOrders, updateOrderStatus } from "../controllers/orderController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

import { validate } from "../middlewares/validateMiddleware.js";

import { placeOrderSchema } from "../validators/orderValidator.js";

const router = express.Router();

router.post("/place", protect, authorize("CUSTOMER"), validate(placeOrderSchema), placeOrder);
router.get("/my-orders", protect, authorize("CUSTOMER"), getMyOrders);

router.get("/all", protect, authorize("ADMIN"), getAllOrders);
router.put("/status/:id", protect, authorize("ADMIN"), validate(placeOrderSchema), updateOrderStatus);

export default router;