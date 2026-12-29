const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

// CREATE NEW ORDER
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      items,
      shippingAddress,
      paymentMethod
    } = req.body;

    const {
      fullName,
      phone,
      address,
      city,
      state
    } = shippingAddress || {};

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      !fullName ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required order details'
      });
    }

    if (!['cash_on_delivery', 'bank_transfer'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method'
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        if (
          !mongoose.Types.ObjectId.isValid(item.product) ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1
        ) {
          throw new Error('Invalid product or quantity');
        }

        const quantity = Number(item.quantity);

        const product = await Product.findById(item.product).session(session);

        if (!product) {
          throw new Error('A product in your order was not found');
        }

        if (product.stock < quantity) {
          throw new Error(`Not enough stock for ${product.name}`);
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            stock: { $gte: quantity }
          },
          {
            $inc: { stock: -quantity }
          },
          {
            new: true,
            session
          }
        );

        if (!updatedProduct) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        subtotal += product.price * quantity;

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.image
        });
      }

      const deliveryFee = 2500;
      const total = subtotal + deliveryFee;

      const orders = await Order.create(
        [{
          user: req.user._id,
          items: orderItems,
          shippingAddress: {
            fullName,
            phone,
            address,
            city,
            state
          },
          paymentMethod,
          subtotal,
          deliveryFee,
          total
        }],
        { session }
      );

      createdOrder = orders[0];
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: createdOrder
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    await session.endSession();
  }
};

// GET CUSTOMER ORDERS
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id
    })
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL ORDERS (ADMIN)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'fullName email')
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE ORDER STATUS (ADMIN)
exports.updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};