import express from "express";

import { createCoupon, getCoupons, deactivateCoupon, applyCoupon } from "../controllers/couponController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

import { validate } from "../middlewares/validateMiddleware.js";

import { createCouponSchema } from "../validators/couponValidator.js";

const router = express.Router();

router.post("/", protect, authorize("ADMIN"), validate(createCouponSchema), createCoupon);
router.get("/", protect, authorize("ADMIN"), getCoupons);
router.put("/deactivate/:id", protect, authorize("ADMIN"), validate(createCouponSchema), deactivateCoupon);
router.post("/apply", protect, authorize("CUSTOMER"), validate(createCouponSchema), applyCoupon);

export default router;