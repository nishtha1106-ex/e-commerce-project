import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({

    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        enum: ["CARD", "UPI", "COD"],
        required: true
    },

    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },

    idempotencyKey: {
        type: String,
        required: true,
        unique: true
    },

    status: {
        type: String,
        enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED"],
        default: "PENDING"
    },

    refundAmount: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;