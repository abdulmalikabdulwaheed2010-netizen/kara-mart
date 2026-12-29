import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  Search,
  RefreshCw
} from 'lucide-react';

import Header from '../components/Header.jsx';
import api from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/orders');
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load orders. Check administrator access.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError('');

      await api.patch(`/orders/${orderId}/status`, { status });

      setOrders(previous =>
        previous.map(order =>
          order._id === orderId
            ? { ...order, status }
            : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    const customer = order.user?.fullName || '';
    const orderId = order._id || '';

    return `${customer} ${orderId}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const formatDate = date =>
    new Date(date).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  return (
    <>
      <Header />

      <main className="admin-orders-page">
        <div className="admin-orders-heading">
          <div>
            <Link to="/admin" className="admin-back-link">
              <ArrowLeft size={17} /> Dashboard
            </Link>

            <h1>Order Management</h1>
            <p>View and manage customer orders.</p>
          </div>

          <button
            className="admin-orders-refresh"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <section className="admin-orders-summary">
          <Package size={25} />
          <div>
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
          </div>
        </section>

        {error && (
          <div className="admin-message admin-message-error">
            {error}
          </div>
        )}

        <section className="admin-orders-card">
          <div className="admin-orders-toolbar">
            <h2>All Customer Orders</h2>

            <div className="admin-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search customer or order..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p className="admin-table-message">
              Loading orders...
            </p>
          ) : filteredOrders.length === 0 ? (
            <p className="admin-table-message">
              No orders found.
            </p>
          ) : (
            <div className="admin-orders-scroll">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order._id}>
                      <td>
                        #{order._id.slice(-7).toUpperCase()}
                      </td>

                      <td>
                        {order.user?.fullName || 'Customer'}
                      </td>

                      <td>
                        {formatDate(order.createdAt)}
                      </td>

                      <td>
                        ₦{Number(order.total).toLocaleString('en-NG')}
                      </td>

                      <td>
                        <span
                          className={`admin-order-status status-${order.status}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <select
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={e =>
                            updateStatus(order._id, e.target.value)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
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

export default Orders;