import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  ShoppingBag,
  LogOut,
  Mail,
  Phone
} from 'lucide-react';
import Header from '../components/Header.jsx';

function Account() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem('kara-user') || '{}'
  );

  const handleLogout = () => {
    localStorage.removeItem('kara-token');
    localStorage.removeItem('kara-user');
    navigate('/login');
  };

  return (
    <>
      <Header />

      <main className="account-page">
        <div className="account-heading">
          <span>YOUR ACCOUNT</span>
          <h1>My Account</h1>
          <p>Manage your KARA MART account.</p>
        </div>

        <section className="account-profile-card">
          <div className="account-avatar">
            <User size={35} />
          </div>

          <div>
            <h2>{user.fullName || 'Customer'}</h2>
            <p>KARA MART Customer</p>
          </div>
        </section>

        <section className="account-details-card">
          <h3>Personal Information</h3>

          <div className="account-detail">
            <Mail size={19} />
            <div>
              <small>Email Address</small>
              <p>{user.email || 'Not available'}</p>
            </div>
          </div>

          <div className="account-detail">
            <Phone size={19} />
            <div>
              <small>Phone Number</small>
              <p>{user.phone || 'Not available'}</p>
            </div>
          </div>
        </section>

        <section className="account-actions">
          <Link to="/my-orders" className="account-action-link">
            <Package size={20} />
            <span>My Orders</span>
          </Link>

          <Link to="/" className="account-action-link">
            <ShoppingBag size={20} />
            <span>Continue Shopping</span>
          </Link>

          <button
            type="button"
            className="account-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            Logout
          </button>
        </section>
      </main>
    </>
  );
}

export default Account;