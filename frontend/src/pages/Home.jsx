import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Headphones
} from 'lucide-react';

import Header from '../components/Header.jsx';
import ProductCard from '../components/ProductCard.jsx';
import api, { resolveImageUrl } from '../services/api';

const defaultCategories = [
  'Electronics',
  'Fashion',
  'Accessories',
  'Home & Living'
];

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/products');

        const fetchedProducts = response.data.products || [];

        const formattedProducts = fetchedProducts.map(product => ({
          ...product,
          id: product._id,
          image: resolveImageUrl(product.image),
          rating: product.rating || 0
        }));

        setProducts(formattedProducts);

        const availableCategories = [
          ...new Set(
            fetchedProducts
              .map(product => product.category)
              .filter(Boolean)
          )
        ];

        if (availableCategories.length > 0) {
          setCategories(availableCategories);
        }
      } catch (err) {
        console.error('Product loading error:', err);
        setError('Unable to load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  return (
    <>
      <Header />

      <main className="home-container">

        <section className="hero">
          <div className="hero-content">
            <span className="hero-label">
              YOUR EVERYDAY SHOPPING DESTINATION
            </span>

            <h1>
              Shop Smart.
              <br />
              <span>Live Better.</span>
            </h1>

            <p>
              Discover quality products, amazing deals and
              a better shopping experience, all in one place.
            </p>

            <button onClick={scrollToProducts}>
              Explore Products
              <ArrowRight size={19} />
            </button>

            <div className="hero-note">
              <ShoppingBag size={17} />
              Everything you need, just a click away.
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900"
              alt="Premium headphones"
            />

            <div className="hero-image-tag">
              <strong>KARA MART</strong>
              <span>Shop with confidence.</span>
            </div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="benefit-item">
            <Truck size={27} />
            <div>
              <h3>Reliable Delivery</h3>
              <p>Convenient order delivery</p>
            </div>
          </div>

          <div className="benefit-item">
            <ShieldCheck size={27} />
            <div>
              <h3>Secure Shopping</h3>
              <p>A safer shopping experience</p>
            </div>
          </div>

          <div className="benefit-item">
            <Headphones size={27} />
            <div>
              <h3>Customer Support</h3>
              <p>We're here to help</p>
            </div>
          </div>
        </section>

        <section className="categories-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">FIND WHAT YOU NEED</span>
              <h2>Shop by Category</h2>
            </div>
          </div>

          <div className="categories-grid">
            {categories.map((category, index) => (
              <button
                className="category-card"
                key={category}
                onClick={scrollToProducts}
              >
                <span className="category-number">
                  0{index + 1}
                </span>

                <strong>{category}</strong>

                <ArrowRight size={20} />
              </button>
            ))}
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">OUR COLLECTION</span>
              <h2>Popular Products</h2>
              <p>Explore products available at KARA MART.</p>
            </div>

            <button
              className="view-products"
              onClick={scrollToProducts}
            >
              Explore All <ArrowRight size={17} />
            </button>
          </div>

          {loading && (
            <p className="product-message">
              Loading products from KARA MART...
            </p>
          )}

          {error && (
            <p className="auth-error">{error}</p>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="empty-products">
              <ShoppingBag size={42} />
              <h3>No products available yet</h3>
              <p>
                Our collection will appear here when products
                are added to the store.
              </p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="products-grid">
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
        </section>

        <section className="home-cta">
          <div>
            <span>THE KARA MART EXPERIENCE</span>
            <h2>Shopping made simple.</h2>
            <p>
              Find your favourites and enjoy a better way to shop.
            </p>
          </div>

          <button onClick={scrollToProducts}>
            Start Shopping <ArrowRight size={18} />
          </button>
        </section>

      </main>
    </>
  );
}

export default Home;