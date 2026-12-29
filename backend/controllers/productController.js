const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (buffer) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    {
      folder: 'kara-mart/products',
      resource_type: 'image'
    },
    (error, result) => {
      if (error) reject(error);
      else resolve(result.secure_url);
    }
  );

  stream.end(buffer);
});

const getImagePath = async (req) => {
  if (!req.file) return null;

  if (req.file.buffer) {
    return uploadToCloudinary(req.file.buffer);
  }

  return `/uploads/${req.file.filename}`;
};

// GET ALL PRODUCTS
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      page = 1,
      limit = 100,
      sort = 'newest'
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search) {
      filter.name = {
        $regex: search.trim(),
        $options: 'i'
      };
    }

    if (category && category.toLowerCase() !== 'all') {
      filter.category = {
        $regex: `^${category.trim()}$`,
        $options: 'i'
      };
    }

    let sortOption = { createdAt: -1 };

    if (sort === 'price-low') sortOption = { price: 1 };
    if (sort === 'price-high') sortOption = { price: -1 };
    if (sort === 'name') sortOption = { name: 1 };

    const totalProducts = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .sort(sortOption)
      .skip((pageNumber - 1) * pageLimit)
      .limit(pageLimit);

    res.json({
      success: true,
      count: products.length,
      totalProducts,
      totalPages: Math.ceil(totalProducts / pageLimit),
      currentPage: pageNumber,
      products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET SINGLE PRODUCT
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }
};

// CREATE PRODUCT
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      oldPrice,
      category,
      image,
      stock,
      isFeatured
    } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price and category are required'
      });
    }

    if (
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      (oldPrice !== undefined &&
        (!Number.isFinite(Number(oldPrice)) || Number(oldPrice) < 0)) ||
      (stock !== undefined &&
        (!Number.isInteger(Number(stock)) || Number(stock) < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid price, old price and stock values'
      });
    }

    const uploadedImage = await getImagePath(req);
    const imagePath = uploadedImage || (image || '');

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      oldPrice: oldPrice === undefined ? 0 : Number(oldPrice),
      category,
      image: imagePath,
      stock: stock === undefined ? 0 : Number(stock),
      isFeatured: String(isFeatured).toLowerCase() === 'true'
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'price',
      'oldPrice',
      'category',
      'image',
      'stock',
      'rating',
      'isFeatured'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const uploadedImage = await getImagePath(req);

    if (uploadedImage) {
      updates.image = uploadedImage;
    }

    if (updates.isFeatured !== undefined) {
      updates.isFeatured =
        String(updates.isFeatured).toLowerCase() === 'true';
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid update fields provided'
      });
    }

    for (const field of ['price', 'oldPrice', 'stock', 'rating']) {
      if (updates[field] !== undefined) {
        const value = Number(updates[field]);

        if (
          !Number.isFinite(value) ||
          value < 0 ||
          (field === 'stock' && !Number.isInteger(value)) ||
          (field === 'rating' && value > 5)
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field} value`
          });
        }

        updates[field] = value;
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid product ID'
    });
  }
};

// PRODUCT STATISTICS USING AGGREGATION
exports.getProductStats = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          averagePrice: { $avg: '$price' },
          highestPrice: { $max: '$price' },
          lowestPrice: { $min: '$price' }
        }
      }
    ]);

    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          productCount: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalStock: { $sum: '$stock' }
        }
      },
      { $sort: { productCount: -1 } }
    ]);

    res.json({
      success: true,
      overview: stats[0] || {
        totalProducts: 0,
        totalStock: 0,
        averagePrice: 0,
        highestPrice: 0,
        lowestPrice: 0
      },
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};