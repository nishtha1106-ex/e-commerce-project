import express from "express";

import { addReview, getProductReviews, deleteReview } from "../controllers/reviewController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/:productId", getProductReviews);

router.post("/", protect, authorize("CUSTOMER"), addReview);
router.delete("/:id", protect, authorize("CUSTOMER"), deleteReview);

export default router;