import Payment from "../models/paymentModel.js";
import Order from "../models/orderModel.js";
import crypto from "crypto";

export const createPayment = async (req, res) => {
    try {
        const { orderId, paymentMethod, idempotencyKey } = req.body;

        if (!orderId || !paymentMethod || !idempotencyKey) {
            return res.status(400).json({
                success: false,
                message: "Order ID, payment method and idempotency key are required"
            });
        }

        const existingPayment = await Payment.findOne({
            idempotencyKey
        });

        if (existingPayment) {
            return res.status(200).json({
                success: true,
                message: "Existing payment returned",
                payment: existingPayment
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            customer: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.paymentStatus === "PAID") {
            return res.status(400).json({
                success: false,
                message: "Order is already paid"
            });
        }

        if (!["CARD", "UPI", "COD"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        const payment = await Payment.create({
            order: order._id,
            customer: req.user.id,
            amount: order.totalAmount,
            paymentMethod,
            idempotencyKey
        });

        res.status(201).json({
            success: true,
            message: "Mock payment created",
            payment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const verifyPayment = async (req, res) => {
    try {
        const { paymentId, success } = req.body;

        const payment = await Payment.findOne({
            _id: paymentId,
            customer: req.user.id
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        if (payment.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                message: "Payment has already been processed"
            });
        }

        const order = await Order.findById(payment.order);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (success === true) {
            payment.status = "SUCCESS";
            payment.transactionId = "MOCK-" + crypto.randomUUID();
            order.paymentStatus = "PAID";
        } else {
            payment.status = "FAILED";
            order.paymentStatus = "FAILED";
        }

        await payment.save();
        await order.save();

        res.status(200).json({
            success: true,
            message: "Payment verification completed",
            payment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getPaymentHistory = async (req, res) => {
    try {
        const payments = await Payment.find({
            customer: req.user.id
        }).populate("order");

        res.status(200).json({
            success: true,
            payments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};