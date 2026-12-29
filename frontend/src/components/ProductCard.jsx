
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { resolveImageUrl } from '../services/api';

function ProductCard({ product }) {
  const { addToCart } = useStore();

  return (
    <div className="product-card">
      <div className="product-image">
        <Link to={`/product/${product.id}`} state={{ product }}>
          <img src={resolveImageUrl(product.image)} alt={product.name} />
        </Link>
        <button className="wishlist" aria-label="Wishlist">
          <Heart size={18} />
        </button>
      </div>

      <div className="product-info">
        <small>{product.category}</small>

        <Link
          to={`/product/${product.id}`}
          state={{ product }}
          className="product-title-link"
        >
          <h3>{product.name}</h3>
        </Link>

        <div className="rating">
          <Star size={15} fill="#f5a623" color="#f5a623" />
          {product.rating}
        </div>

        <strong>
          ₦{product.price.toLocaleString('en-NG')}
        </strong>

        <button
          className="add-cart"
          onClick={() => addToCart(product)}
        >
          <ShoppingCart size={16} /> Add to Cart
        </button>
      </div>
    </div>
  );
}

export default ProductCard;