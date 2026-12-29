import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

import Header from '../components/Header.jsx';
import api from '../services/api';

function Admin() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    customers: 0,
    sales: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      const [productsRes, ordersRes, customersRes] =
        await Promise.all([
          api.get('/products'),
          api.get('/orders'),
          api.get('/auth/users')
        ]);

      const products = productsRes.data.products || [];
      const orders = ordersRes.data.orders || [];
      const customers = customersRes.data.users || [];

      const sales = orders.reduce(
        (total, order) => total + Number(order.total || 0),
        0
      );

      setStats({
        products: products.length,
        orders: orders.length,
        customers: customers.length,
        sales
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard statistics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Products',
      value: stats.products,
      icon: Package,
      link: '/admin/products'
    },
    {
      title: 'Total Orders',
      value: stats.orders,
      icon: ShoppingBag,
      link: '/admin/orders'
    },
    {
      title: 'Total Customers',
      value: stats.customers,
      icon: Users,
      link: '/admin'
    },
    {
      title: 'Total Sales',
      value: `₦${stats.sales.toLocaleString('en-NG')}`,
      icon: TrendingUp,
      link: '/admin/orders'
    }
  ];

  return (
    <>
      <Header />

      <main className="admin-dashboard">
        <div className="admin-dashboard-heading">
          <div>
            <span className="admin-eyebrow">KARA MART MANAGEMENT</span>
            <h1>Admin Dashboard</h1>
            <p>Welcome back! Here's your store overview.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={fetchStats}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="admin-dashboard-error">
            {error}
          </div>
        )}

        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <section className="admin-stats-grid">
            {cards.map((card, index) => {
              const Icon = card.icon;

              return (
                <Link
                  to={card.link}
                  className="admin-stat-card"
                  key={index}
                >
                  <div className="admin-stat-icon">
                    <Icon size={24} />
                  </div>

                  <p>{card.title}</p>
                  <h2>{card.value}</h2>

                  <span>
                    View details <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </section>
        )}

        <section className="admin-quick-actions">
          <h2>Quick Management</h2>

          <div className="admin-action-grid">
            <Link to="/admin/products">
              <Package size={23} />
              <div>
                <h3>Manage Products</h3>
                <p>Add, edit and remove products.</p>
              </div>
              <ArrowRight />
            </Link>

            <Link to="/admin/orders">
              <ShoppingBag size={23} />
              <div>
                <h3>Manage Orders</h3>
                <p>View customer purchases and update status.</p>
              </div>
              <ArrowRight />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}

export default Admin;