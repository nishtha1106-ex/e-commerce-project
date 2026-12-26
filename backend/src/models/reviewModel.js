import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        trim: true,
        maxlength: 1000
    },

    isApproved: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

reviewSchema.index(
    { product: 1, customer: 1 },
    { unique: true }
);

const Review = mongoose.model("Review", reviewSchema);

export default Review;