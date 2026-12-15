
import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const router = express.Router();

// 1. POST - Place a new order
router.post("/", async (req, res) => {
    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) ||
            products.length === 0) {
            return res.status(400).json({
                message: "Username and products are required"
            });
        }

        let totalAmount = 0;
        let orderProducts = [];

        // Check product availability
        for (let i = 0; i < products.length; i++) {

            const item = products[i];

            if (!mongoose.Types.ObjectId.isValid(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1) {
                return res.status(400).json({
                    message: "Invalid product ID or quantity"
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: "Insufficient stock for " +
                        product.productName
                });
            }

            totalAmount += product.price * item.quantity;

            orderProducts.push({
                productId: product._id,
                quantity: item.quantity,
                price: product.price
            });
        }

        // Create order
        const order = new Order({
            userName,
            products: orderProducts,
            totalAmount,
            orderStatus: "Pending"
        });

        const savedOrder = await order.save();

        // Reduce product stock
        for (let i = 0; i < orderProducts.length; i++) {
            await Product.findByIdAndUpdate(
                orderProducts[i].productId,
                {
                    $inc: {
                        stock: -orderProducts[i].quantity
                    }
                }
            );
        }

        res.status(201).json({
            message: "Order placed successfully",
            order: savedOrder
        });

    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// 2. GET - Retrieve all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("products.productId");

        res.status(200).json(orders);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 3. GET - Retrieve order by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(req.params.id)
            .populate("products.productId");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json(order);
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// 4. PUT - Update order status
router.put("/:id/status", async (req, res) => {
    try {
        const { orderStatus } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        if (!["Pending", "Processing", "Shipped", "Delivered",
            "Cancelled"].includes(orderStatus)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            message: "Order status updated successfully",
            order: order
        });
    }
    catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

export default router;
