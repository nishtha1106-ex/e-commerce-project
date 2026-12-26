import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    discountType: {
        type: String,
        enum: ["PERCENTAGE", "FIXED"],
        required: true
    },

    discountValue: {
        type: Number,
        required: true,
        min: 1
    },

    minPurchase: {
        type: Number,
        default: 0
    },

    maxDiscount: {
        type: Number,
        default: null
    },

    expiresAt: {
        type: Date,
        required: true
    },

    usageLimit: {
        type: Number,
        default: null
    },

    usageCount: {
        type: Number,
        default: 0
    },

    perCustomerLimit: {
        type: Number,
        default: 1
    },

    usedBy: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        count: {
            type: Number,
            default: 0
        }
    }],

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

const Coupon = mongoose.model("Coupon", couponSchema);

export default Coupon;