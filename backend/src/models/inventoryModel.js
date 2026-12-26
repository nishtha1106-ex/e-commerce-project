import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    changeType: {
        type: String,
        enum: ["STOCK_IN", "STOCK_OUT"],
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    previousStock: {
        type: Number,
        required: true
    },

    newStock: {
        type: Number,
        required: true
    },

    reason: {
        type: String,
        default: "Manual stock update"
    }

}, { timestamps: true });

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;