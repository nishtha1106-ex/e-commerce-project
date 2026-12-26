import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";

export const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        const product = await Product.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({ message: "Product not found" });
        }

        const qty = Number(quantity) || 1;

        if (!Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({ message: "Invalid quantity" });
        }

        if (product.stock < qty) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        let cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: []
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (item) {
            if (item.quantity + qty > product.stock) {
                return res.status(400).json({ message: "Insufficient stock" });
            }

            item.quantity += qty;
        } else {
            cart.items.push({
                product: productId,
                quantity: qty
            });
        }

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id })
            .populate("items.product", "name price stock images");

        if (!cart) {
            return res.status(200).json({
                success: true,
                items: [],
                totalPrice: 0
            });
        }

        const totalPrice = cart.items.reduce((total, item) => {
            return total + item.product.price * item.quantity;
        }, 0);

        res.status(200).json({
            success: true,
            cart,
            totalPrice
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCartQuantity = async (req, res) => {
    try {
        const { quantity } = req.body;

        const qty = Number(quantity);

        if (!Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({ message: "Invalid quantity" });
        }

        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        const product = await Product.findById(item.product);

        if (!product || qty > product.stock) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        item.quantity = qty;

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Cart quantity updated",
            cart
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        cart.items.pull(req.params.itemId);

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Item removed from cart"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { $set: { items: [] } }
        );

        res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
