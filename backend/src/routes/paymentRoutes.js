import express from "express";

import { createPayment, verifyPayment, getPaymentHistory } from "../controllers/paymentController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

import { validate } from "../middlewares/validateMiddleware.js";

import { createPaymentSchema, verifyPaymentSchema } from "../validators/paymentValidator.js";

const router = express.Router();

router.use(protect, authorize("CUSTOMER"));

router.post("/create", validate(createPaymentSchema), createPayment);
router.post("/verify", validate(verifyPaymentSchema), verifyPayment);
router.get("/history", getPaymentHistory);

export default router;