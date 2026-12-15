
import mongoose from "mongoose";

// Create Product Schema
const productSchema = new mongoose.Schema({

    productName: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        min: 0.01
    },

    stock: {
        type: Number,
        min: 0
    },

    description: {
        type: String
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

// Create Product Model
const Product = mongoose.model("Product", productSchema);

// Export Product Model
export default Product;
