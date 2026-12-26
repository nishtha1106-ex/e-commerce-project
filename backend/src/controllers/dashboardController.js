import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";

export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();

        const totalCustomers = await User.countDocuments({
            role: "CUSTOMER"
        });

        const totalSellers = await User.countDocuments({
            role: "SELLER"
        });

        const totalProducts = await Product.countDocuments({
            isActive: true
        });

        const totalOrders = await Order.countDocuments();

        const revenue = await Order.aggregate([
            {
                $match: {
                    paymentStatus: "PAID"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" }
                }
            }
        ]);

        const lowStockProducts = await Product.find({
            stock: { $lte: 5 },
            isActive: true
        }).select("name stock price");

        res.status(200).json({
            success: true,
            dashboard: {
                totalUsers,
                totalCustomers,
                totalSellers,
                totalProducts,
                totalOrders,
                totalRevenue: revenue[0]?.totalRevenue || 0,
                lowStockProducts
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getBestSellingProducts = async (req, res) => {
    try {
        const products = await Order.aggregate([
            { $match: { paymentStatus: "PAID" } },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product",
                    productName: { $first: "$items.name" },
                    totalSold: { $sum: "$items.quantity" }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({
            success: true,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getMonthlySales = async (req, res) => {
    try {
        const sales = await Order.aggregate([
            { $match: { paymentStatus: "PAID" } },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    totalSales: { $sum: "$totalAmount" },
                    totalOrders: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        res.status(200).json({
            success: true,
            sales
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};