
import express from "express";
import cors from "cors";
import helmet from "helmet";
import categoryRoutes from "./src/routes/categoryRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import productRoutes from "./src/routes/productRoutes.js";
import cartRoutes from "./src/routes/cartRoutes.js";
import couponRoutes from "./src/routes/couponRoutes.js";
import orderRoutes from "./src/routes/orderRoutes.js";
import inventoryRoutes from "./src/routes/inventoryRoutes.js";
import paymentRoutes from "./src/routes/paymentRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";
import { notFound, errorHandler } from "./src/middlewares/errorMiddleware.js";

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/products", productRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use(notFound);
app.use(errorHandler);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "E-Commerce API is running"
    });
});

export default app;
