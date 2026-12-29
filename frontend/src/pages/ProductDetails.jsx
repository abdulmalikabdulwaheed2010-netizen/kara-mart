import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Star } from 'lucide-react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { resolveImageUrl } from '../services/api';

function ProductDetails() {
  const { state } = useLocation();
  const { addToCart } = useStore();
  const product = state?.product;

  if (!product) {
    return (
      <>
        <Header />
        <main className="details-page">
          <h2>Product not found</h2>
          <Link to="/">Return to Shop</Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="details-page">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} /> Back to Shop
        </Link>

        <div className="details-layout">
          <div className="details-image">
            <img src={resolveImageUrl(product.image)} alt={product.name} />
          </div>

          <div className="details-info">
            <small>{product.category}</small>
            <h1>{product.name}</h1>

            <div className="rating">
              <Star size={17} fill="#f5a623" color="#f5a623" />
              {product.rating} Customer Rating
            </div>

            <h2>
              ₦{product.price.toLocaleString('en-NG')}
            </h2>

            <p>
              Discover quality and value with this product
              from KARA MART. Shop confidently and enjoy
              a convenient shopping experience.
            </p>

            <button
              className="add-cart details-cart"
              onClick={() => addToCart(product)}
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>

            <p className="delivery-note">
              Quality products. Convenient shopping.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default ProductDetails;