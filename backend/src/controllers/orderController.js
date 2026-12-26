import mongoose from "mongoose";
import Order from "../models/orderModel.js";
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";
import Coupon from "../models/couponModel.js";

export const placeOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { deliveryAddress, couponCode } = req.body;

        if (!deliveryAddress) {
            return res.status(400).json({
                success: false,
                message: "Delivery address is required"
            });
        }

        session.startTransaction();

        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product").session(session);

        if (!cart || cart.items.length === 0) {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        let subtotal = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = await Product.findById(item.product._id).session(session);

            if (!product || !product.isActive) {
                throw new Error("A product is unavailable");
            }

            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for ${product.name}`);
            }

            subtotal += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        let discount = 0;
        let appliedCoupon = null;

        if (couponCode) {
            const coupon = await Coupon.findOne({
                code: couponCode.toUpperCase(),
                isActive: true
            }).session(session);

            if (!coupon) {
                throw new Error("Invalid coupon");
            }

            if (new Date() > coupon.expiresAt) {
                throw new Error("Coupon has expired");
            }

            if (subtotal < coupon.minPurchase) {
                throw new Error("Minimum purchase amount not reached");
            }

            if (
                coupon.usageLimit !== null &&
                coupon.usageCount >= coupon.usageLimit
            ) {
                throw new Error("Coupon usage limit reached");
            }

            const userUsage = coupon.usedBy.find(
                item => item.user.toString() === req.user.id
            );

            if (
                userUsage &&
                userUsage.count >= coupon.perCustomerLimit
            ) {
                throw new Error("Coupon usage limit reached for this customer");
            }

            if (coupon.discountType === "PERCENTAGE") {
                discount = subtotal * coupon.discountValue / 100;
            } else {
                discount = coupon.discountValue;
            }

            if (coupon.maxDiscount !== null) {
                discount = Math.min(discount, coupon.maxDiscount);
            }

            discount = Math.min(discount, subtotal);

            coupon.usageCount += 1;

            if (userUsage) {
                userUsage.count += 1;
            } else {
                coupon.usedBy.push({
                    user: req.user.id,
                    count: 1
                });
            }

            await coupon.save({ session });
            appliedCoupon = coupon._id;
        }

        const totalAmount = subtotal - discount;

        const [order] = await Order.create([{
            customer: req.user.id,
            items: orderItems,
            deliveryAddress,
            subtotal,
            discount,
            totalAmount,
            coupon: appliedCoupon
        }], { session });

        for (const item of cart.items) {
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.product._id,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedProduct) {
                throw new Error("Stock changed. Please try again.");
            }
        }

        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { $set: { items: [] } },
            { session }
        );

        await session.commitTransaction();

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        await session.abortTransaction();

        res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        session.endSession();
    }
};


export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            customer: req.user.id
        }).populate("items.product", "name images");

        res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("customer", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "CONFIRMED",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};