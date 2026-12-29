import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { resolveImageUrl } from '../services/api';

function Cart() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal
  } = useStore();

  return (
    <>
      <Header />

      <main className="cart-page">
        <h1>Shopping Cart</h1>
        <p className="cart-subtitle">Review your selected products.</p>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={55} />
            <h2>Your cart is empty</h2>
            <p>Discover something you'll love.</p>
            <Link to="/" className="checkout-button">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map(item => (
                <div className="cart-item" key={item.id}>
                  <img src={resolveImageUrl(item.image)} alt={item.name} />

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                    <strong>
                      ₦{item.price.toLocaleString('en-NG')}
                    </strong>

                    <div className="quantity-controls">
                      <button onClick={() => updateQuantity(item.id, -1)}>
                        <Minus size={15} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)}>
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    className="remove-item"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
              ))}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items ({cart.length})</span>
                <strong>₦{cartTotal.toLocaleString('en-NG')}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <strong>Calculated at checkout</strong>
              </div>

              <hr />

              <div className="summary-total">
                <span>Total</span>
                <strong>₦{cartTotal.toLocaleString('en-NG')}</strong>
              </div>

              <Link to="/checkout" className="checkout-button">
                Proceed to Checkout
              </Link>

              <Link to="/" className="continue-shopping">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Cart;