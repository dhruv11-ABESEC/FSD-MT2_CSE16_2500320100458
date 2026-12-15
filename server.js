import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
dotenv.config();

const app = express();

app.use(express.json());

app.use("/api/products", productRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(3005, () => {
            console.log("Server running on port 3005");
        });
    })
    .catch((error) => {
        console.log("MongoDB Error:", error.message);
    });
    app.use("/api/cart", cartRoutes);
    app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);