import Coupon from "../models/couponModel.js";

export const createCoupon = async (req, res) => {
    try {
        const {
            code,
            discountType,
            discountValue,
            minPurchase,
            maxDiscount,
            expiresAt,
            usageLimit,
            perCustomerLimit
        } = req.body;

        const existingCoupon = await Coupon.findOne({
            code: code.toUpperCase()
        });

        if (existingCoupon) {
            return res.status(400).json({
                success: false,
                message: "Coupon already exists"
            });
        }

        const coupon = await Coupon.create({
            code,
            discountType,
            discountValue,
            minPurchase,
            maxDiscount,
            expiresAt,
            usageLimit,
            perCustomerLimit
        });

        res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            coupon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find();

        res.status(200).json({
            success: true,
            coupons
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const deactivateCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Coupon deactivated successfully",
            coupon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const applyCoupon = async (req, res) => {
    try {
        const { code, cartTotal } = req.body;

        const coupon = await Coupon.findOne({
            code: code.toUpperCase(),
            isActive: true
        });

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Invalid or inactive coupon"
            });
        }

        if (new Date() > coupon.expiresAt) {
            return res.status(400).json({
                success: false,
                message: "Coupon has expired"
            });
        }

        if (cartTotal < coupon.minPurchase) {
            return res.status(400).json({
                success: false,
                message: "Minimum purchase amount not reached"
            });
        }

        if (
            coupon.usageLimit !== null &&
            coupon.usageCount >= coupon.usageLimit
        ) {
            return res.status(400).json({
                success: false,
                message: "Coupon usage limit reached"
            });
        }

        const userUsage = coupon.usedBy.find(
            item => item.user.toString() === req.user.id
        );

        if (
            userUsage &&
            userUsage.count >= coupon.perCustomerLimit
        ) {
            return res.status(400).json({
                success: false,
                message: "You have already used this coupon maximum times"
            });
        }

        let discount = 0;

        if (coupon.discountType === "PERCENTAGE") {
            discount = (cartTotal * coupon.discountValue) / 100;
        } else {
            discount = coupon.discountValue;
        }

        if (coupon.maxDiscount !== null) {
            discount = Math.min(discount, coupon.maxDiscount);
        }

        discount = Math.min(discount, cartTotal);

        res.status(200).json({
            success: true,
            message: "Coupon applied successfully",
            originalPrice: cartTotal,
            discount,
            finalPrice: cartTotal - discount
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};