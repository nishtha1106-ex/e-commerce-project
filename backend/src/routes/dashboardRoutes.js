import express from "express";

import { getDashboardStats, getBestSellingProducts, getMonthlySales } from "../controllers/dashboardController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("ADMIN"));

router.get("/stats", getDashboardStats);
router.get("/best-selling", getBestSellingProducts);
router.get("/monthly-sales", getMonthlySales);

export default router;