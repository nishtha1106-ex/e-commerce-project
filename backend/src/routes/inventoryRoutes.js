import express from "express";

import { updateStock, getInventoryHistory } from "../controllers/inventoryController.js";

import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.put("/update", protect, authorize("ADMIN"), updateStock);

router.get("/history", protect, authorize("ADMIN"), getInventoryHistory);

export default router;