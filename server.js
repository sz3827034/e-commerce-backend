import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/productModel.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

let isDbConnected = false;

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    isDbConnected = true;
  })
  .catch((error) => {
    console.error('❌ Database Connection Failed:', error.message);
  });

// Health Check Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running 🚀',
    databaseConnected: isDbConnected,
  });
});

// Test Product Creation Route
app.get('/api/products/test', async (req, res) => {
  if (!isDbConnected) {
    return res.status(503).json({
      success: false,
      message: 'Database not connected yet.',
    });
  }

  try {
    const sampleProduct = new Product({
      name: 'Sample E-Commerce Shoes',
      image: '/images/shoes.jpg',
      description: 'Super comfortable running shoes.',
      category: 'Footwear',
      price: 89.99,
      countInStock: 10,
    });

    const createdProduct = await sampleProduct.save();

    res.status(201).json({
      success: true,
      message: 'Product saved successfully!',
      product: createdProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error saving product',
      error: error.message,
    });
  }
});

// Handle Unknown Routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});