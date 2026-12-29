import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Mail, Phone, MapPin } from 'lucide-react';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2><ShoppingBag size={22} /> KARA MART</h2>
          <p>Shop Smart. Live Better.</p>
          <p>Your trusted destination for quality products.</p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/login">My Account</Link>
        </div>

        <div>
          <h3>Customer Support</h3>
          <p><Mail size={16} /> support@karamart.com</p>
          <p><Phone size={16} /> Contact Support</p>
          <p><MapPin size={16} /> Nigeria</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} KARA MART. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;