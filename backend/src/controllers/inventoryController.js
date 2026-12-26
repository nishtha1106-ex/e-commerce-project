import Product from "../models/productModel.js";
import Inventory from "../models/inventoryModel.js";

export const updateStock = async (req, res) => {
    try {
        const { productId, quantity, changeType, reason } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID and positive quantity are required"
            });
        }

        if (!["STOCK_IN", "STOCK_OUT"].includes(changeType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock change type"
            });
        }

        const change = changeType === "STOCK_IN" ? quantity : -quantity;

        const filter = { _id: productId };

        if (changeType === "STOCK_OUT") {
            filter.stock = { $gte: quantity };
        }

        const product = await Product.findOneAndUpdate(
            filter,
            { $inc: { stock: change } },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(400).json({
                success: false,
                message: "Product not found or insufficient stock"
            });
        }

        const previousStock = product.stock - change;

        const inventoryLog = await Inventory.create({
            product: product._id,
            updatedBy: req.user.id,
            changeType,
            quantity,
            previousStock,
            newStock: product.stock,
            reason
        });

        res.status(200).json({
            success: true,
            message: "Stock updated successfully",
            product,
            inventoryLog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getInventoryHistory = async (req, res) => {
    try {
        const history = await Inventory.find()
            .populate("product", "name stock")
            .populate("updatedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            history
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};