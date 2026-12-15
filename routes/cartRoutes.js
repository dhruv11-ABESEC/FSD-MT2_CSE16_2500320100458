
import express from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const router = express.Router();

// 1. POST - Add product to cart
router.post("/", async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || !quantity) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: "Insufficient product stock"
            });
        }

        const cart = new Cart({
            userName,
            productId,
            quantity
        });

        const savedCart = await cart.save();

        res.status(201).json({
            message: "Product added to cart successfully",
            cart: savedCart
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// 2. GET - Retrieve cart items of a user
router.get("/:userName", async (req, res) => {
    try {
        const cartItems = await Cart.find({
            userName: req.params.userName
        }).populate("productId");

        res.status(200).json(cartItems);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 3. PUT - Update product quantity
router.put("/:id", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid cart ID"
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findById(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        const product = await Product.findById(cart.productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient product stock"
            });
        }

        cart.quantity = quantity;

        await cart.save();

        res.status(200).json({
            message: "Cart quantity updated successfully",
            cart: cart
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// 4. DELETE - Remove item from cart
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid cart ID"
            });
        }

        const cart = await Cart.findByIdAndDelete(
            req.params.id
        );

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.status(200).json({
            message: "Item removed from cart successfully"
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

export default router;
