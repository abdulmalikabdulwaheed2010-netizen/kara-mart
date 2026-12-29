import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  ArrowLeft,
  X
} from 'lucide-react';

import Header from '../components/Header.jsx';
import api, { resolveImageUrl } from '../services/api';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  oldPrice: '',
  category: '',
  image: '',
  stock: '',
  isFeatured: false
};

function Products() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/products');
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load products. Check your administrator access.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError('');
    setSuccess('');
    setSelectedImage(null);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);

    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      oldPrice: product.oldPrice ?? '',
      category: product.category || '',
      image: product.image || '',
      stock: product.stock ?? '',
      isFeatured: Boolean(product.isFeatured)
    });

    setError('');
    setSuccess('');
    setSelectedImage(null);
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;

    if (file && !file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      setSelectedImage(null);
      e.target.value = '';
      return;
    }

    if (file && file.size > 5 * 1024 * 1024) {
      setError('Please choose an image smaller than 5 MB.');
      setSelectedImage(null);
      e.target.value = '';
      return;
    }

    setError('');
    setSelectedImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    try {
      setSaving(true);

      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('description', formData.description);
      payload.append('price', String(Number(formData.price)));
      payload.append('oldPrice', String(Number(formData.oldPrice || 0)));
      payload.append('category', formData.category);
      payload.append('stock', String(Number(formData.stock || 0)));
      payload.append('isFeatured', String(formData.isFeatured));

      if (selectedImage) {
        payload.append('image', selectedImage);
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setSuccess('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        setSuccess('Product added successfully!');
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      setSelectedImage(null);

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Unable to save product. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/products/${id}`);

      setSuccess('Product deleted successfully!');
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete this product.'
      );
    }
  };

  const filteredProducts = products.filter(product =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <Header />

      <main className="admin-products-page">

        <div className="admin-products-heading">
          <div>
            <Link to="/admin" className="admin-back-link">
              <ArrowLeft size={17} /> Dashboard
            </Link>

            <h1>Product Management</h1>
            <p>Manage your KARA MART product catalogue.</p>
          </div>

          <button
            className="admin-add-button"
            onClick={openAddForm}
          >
            <Plus size={19} />
            Add Product
          </button>
        </div>

        {error && (
          <div className="admin-message admin-message-error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-message admin-message-success">
            {success}
          </div>
        )}

        <section className="admin-products-summary">
          <div>
            <Package size={25} />
            <div>
              <span>Total Products</span>
              <h2>{products.length}</h2>
            </div>
          </div>
        </section>

        {showForm && (
          <section className="admin-product-form-card">
            <div className="admin-form-heading">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

              <button
                type="button"
                className="admin-close-button"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-grid">

                <label>
                  Product Name *
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    minLength="2"
                    required
                  />
                </label>

                <label>
                  Category *
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. Electronics"
                    required
                  />
                </label>

                <label>
                  Price (₦) *
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </label>

                <label>
                  Old Price (₦)
                  <input
                    type="number"
                    name="oldPrice"
                    value={formData.oldPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </label>

                <label>
                  Stock Quantity
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                  />
                </label>

                <label>
                  Product Image
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  {selectedImage ? (
                    <small>{selectedImage.name}</small>
                  ) : editingId && formData.image ? (
                    <small>Current image will be kept unless you choose a new one.</small>
                  ) : (
                    <small>Choose an image from your device (maximum 5 MB).</small>
                  )}
                </label>

              </div>

              <label className="admin-description-label">
                Product Description *
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe this product..."
                  rows="4"
                  required
                />
              </label>

              <label className="admin-featured-option">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                />
                Feature this product
              </label>

              <div className="admin-form-buttons">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Product'
                      : 'Save Product'}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="admin-products-table-card">
          <div className="admin-table-heading">
            <h2>All Products</h2>

            <div className="admin-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="admin-table-message">Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="admin-table-message">
              No products found.
            </p>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product._id}>
                      <td>
                        <div className="admin-product-info">
                          {product.image ? (
                            <img
                              src={resolveImageUrl(product.image)}
                              alt={product.name}
                            />
                          ) : (
                            <div className="admin-product-placeholder">
                              <Package size={20} />
                            </div>
                          )}

                          <strong>{product.name}</strong>
                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        ₦{Number(product.price).toLocaleString()}
                      </td>

                      <td>{product.stock ?? 0}</td>

                      <td>
                        <div className="admin-product-actions">
                          <button
                            type="button"
                            className="admin-edit-button"
                            title="Edit product"
                            onClick={() => openEditForm(product)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            className="admin-delete-button"
                            title="Delete product"
                            onClick={() => handleDelete(product._id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>
    </>
  );
}

export default Products;