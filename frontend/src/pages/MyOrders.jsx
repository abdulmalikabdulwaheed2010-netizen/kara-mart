import React, { useEffect, useState } from 'react';
import { Package, CalendarDays, ShoppingBag } from 'lucide-react';
import Header from '../components/Header.jsx';
import api from '../services/api';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/my-orders');
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your orders. Please log in again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  return (
    <>
      <Header />

      <main className="my-orders-page">
        <div className="my-orders-heading">
          <div>
            <span className="orders-eyebrow">YOUR ACCOUNT</span>
            <h1>My Orders</h1>
            <p>View and track your KARA MART purchases.</p>
          </div>

          <div className="orders-heading-icon">
            <Package size={30} />
          </div>
        </div>

        <div className="orders-count">
          <ShoppingBag size={20} />
          <span>
            {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
          </span>
        </div>

        {loading && (
          <div className="orders-empty-state">
            <Package size={35} />
            <p>Loading your orders...</p>
          </div>
        )}

        {error && (
          <div className="orders-error">
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="orders-empty-state">
            <ShoppingBag size={42} />
            <h3>No orders yet</h3>
            <p>Your purchases will appear here when you place an order.</p>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="my-orders-list">
            {orders.map(order => (
              <article className="my-order-card" key={order._id}>
                <div className="my-order-top">
                  <div>
                    <span className="order-reference-label">
                      ORDER REFERENCE
                    </span>
                    <h3>
                      #{order._id.slice(-8).toUpperCase()}
                    </h3>
                  </div>

                  <span className={`order-status status-${order.status}`}>
                    {order.status}
                  </span>
                </div>

                <div className="my-order-date">
                  <CalendarDays size={16} />
                  <span>{formatDate(order.createdAt)}</span>
                </div>

                <div className="my-order-items">
                  <h4>Order Items</h4>

                  {order.items.map((item, index) => (
                    <div
                      className="my-order-item"
                      key={`${order._id}-${index}`}
                    >
                      <span>{item.name} × {item.quantity}</span>
                      <span>
                        ₦{Number(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-order-total">
                  <span>Total Amount</span>
                  <strong>
                    ₦{Number(order.total).toLocaleString()}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default MyOrders;