import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle,
  Truck,
  AlertCircle
} from 'lucide-react';

import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { resolveImageUrl } from '../services/api';
import api from '../services/api';

function Checkout() {
  const { cart, cartTotal, clearCart } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    payment: 'cash_on_delivery',
    note: ''
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const deliveryFee = 2500;
  const grandTotal = cartTotal + deliveryFee;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!localStorage.getItem('kara-token')) {
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        items: cart.map(item => ({
          product: item.id,
          quantity: Number(item.quantity)
        })),

        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state
        },

        paymentMethod: form.payment
      };

      const response = await api.post('/orders', orderData);

      const savedOrder = response.data.order;

      setOrderNumber(
        savedOrder?._id || response.data.orderId || 'Confirmed'
      );

      clearCart();
      setOrderPlaced(true);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to place your order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <>
        <Header />

        <main className="checkout-page">
          <div className="order-success">
            <CheckCircle size={65} color="#16a34a" />

            <h1>Order Placed Successfully!</h1>

            <p>Thank you for shopping with KARA MART.</p>

            <h3>Order Reference: {orderNumber}</h3>

            <p>Your order has been submitted successfully.</p>

            <Link to="/my-orders" className="checkout-submit">
              View My Orders
            </Link>

            <Link to="/" className="checkout-continue">
              Continue Shopping
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="checkout-page">
        <h1>Checkout</h1>

        <p className="checkout-subtitle">
          Complete your details to place your order.
        </p>

        {error && (
          <div className="checkout-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="checkout-empty">
            <ShoppingBag size={50} />
            <h2>Your cart is empty</h2>
            <Link to="/">Continue Shopping</Link>
          </div>
        ) : (
          <div className="checkout-layout">

            <form className="checkout-form" onSubmit={handleSubmit}>

              <section className="checkout-section">
                <h2>01. Customer Information</h2>

                <label>Full Name</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />

                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                />
              </section>

              <section className="checkout-section">
                <h2>02. Delivery Address</h2>

                <label>Street Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your delivery address"
                  required
                />

                <div className="checkout-two-columns">
                  <div>
                    <label>City</label>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="City"
                      required
                    />
                  </div>

                  <div>
                    <label>State</label>
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>

                <label>Delivery Note (Optional)</label>
                <textarea
                  name="note"
                  value={form.note}
                  onChange={handleChange}
                  placeholder="Special delivery instructions?"
                />
              </section>

              <section className="checkout-section">
                <h2>03. Payment Method</h2>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    value="cash_on_delivery"
                    checked={form.payment === 'cash_on_delivery'}
                    onChange={handleChange}
                  />
                  Pay on Delivery
                </label>

                <p className="payment-description">
                  Pay when your order is delivered.
                </p>
              </section>

              <button
                type="submit"
                className="checkout-submit"
                disabled={loading}
              >
                {loading ? 'Placing Order...' : 'Place My Order'}
              </button>

            </form>

            <aside className="checkout-summary">
              <h2>Your Order</h2>

              {cart.map(item => (
                <div className="checkout-product" key={item.id}>
                  <img src={resolveImageUrl(item.image)} alt={item.name} />

                  <div>
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>

                    <strong>
                      ₦{(item.price * item.quantity).toLocaleString('en-NG')}
                    </strong>
                  </div>
                </div>
              ))}

              <div className="checkout-summary-row">
                <span>Subtotal</span>
                <strong>
                  ₦{cartTotal.toLocaleString('en-NG')}
                </strong>
              </div>

              <div className="checkout-summary-row">
                <span><Truck size={16} /> Delivery Fee</span>
                <strong>
                  ₦{deliveryFee.toLocaleString('en-NG')}
                </strong>
              </div>

              <hr />

              <div className="checkout-grand-total">
                <span>Total</span>
                <strong>
                  ₦{grandTotal.toLocaleString('en-NG')}
                </strong>
              </div>

              <p className="secure-note">
                Thank you for choosing KARA MART.
              </p>
            </aside>

          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Checkout;