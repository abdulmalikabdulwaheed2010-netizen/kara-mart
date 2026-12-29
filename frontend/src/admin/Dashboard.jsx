import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  PlusCircle,
  ClipboardList,
  RefreshCw
} from 'lucide-react';
import Header from '../components/Header.jsx';
import api from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalSales: 0,
    totalCustomers: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const [productResponse, orderResponse] = await Promise.all([
        api.get('/products/stats'),
        api.get('/orders')
      ]);

      const productData = productResponse.data;
      const orders = orderResponse.data.orders || [];

      setStats({
        totalProducts:
          productData.overview?.totalProducts ??
          productData.totalProducts ??
          productData.stats?.totalProducts ?? 0,

        totalOrders: orders.length,

        totalSales: orders
          .filter(order => order.status !== 'cancelled')
          .reduce((sum, order) => sum + Number(order.total || 0), 0),

        totalCustomers: new Set(
          orders.map(order => order.user?._id).filter(Boolean)
        ).size
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard information. Check your admin access.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag
    },
    {
      title: 'Total Sales',
      value: `₦${stats.totalSales.toLocaleString()}`,
      icon: TrendingUp
    },
    {
      title: 'Customers',
      value: stats.totalCustomers,
      icon: Users
    }
  ];

  return (
    <>
      <Header />

      <main className="admin-dashboard">
        <div className="admin-heading">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome to your KARA MART management centre.</p>
          </div>

          <button onClick={fetchDashboard} disabled={loading}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading && <p>Loading dashboard...</p>}

        {error && <p className="auth-error">{error}</p>}

        {!loading && (
          <div className="admin-stats-grid">
            {cards.map(card => {
              const Icon = card.icon;

              return (
                <div className="admin-stat-card" key={card.title}>
                  <Icon size={28} />
                  <div>
                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <section className="admin-actions">
          <h2>Quick Management</h2>

          <div className="admin-actions-grid">
            <Link to="/admin/products">
              <PlusCircle size={22} />
              <span>Add / Manage Products</span>
            </Link>

            <Link to="/admin/orders">
              <ClipboardList size={22} />
              <span>Manage Orders</span>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}

export default Dashboard;