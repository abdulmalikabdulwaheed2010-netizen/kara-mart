import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function Header() {
  const { cartCount } = useStore();
  const navigate = useNavigate();

  const isLoggedIn = Boolean(localStorage.getItem('kara-token'));

  return (
    <header className="header">
      <Link to="/" className="brand">
        KARA MART
      </Link>

      <nav className="header-nav">
        <Link to="/">Home</Link>

        {isLoggedIn && (
          <Link to="/my-orders">
            <Package size={18} />
            My Orders
          </Link>
        )}

        <Link to="/cart">
          <ShoppingCart size={20} />
          Cart ({cartCount})
        </Link>

        <button
          type="button"
         onClick={() => navigate(isLoggedIn ? '/account' : '/login')}
        >
          <User size={18} />
          {isLoggedIn ? 'My Account' : 'Login'}
        </button>
      </nav>
    </header>
  );
}

export default Header;