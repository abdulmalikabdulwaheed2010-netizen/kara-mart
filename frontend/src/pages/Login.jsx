import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, ArrowRight } from 'lucide-react';
import Header from '../components/Header.jsx';
import api from '../services/api';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      const response = await api.post('/auth/login', formData);

      localStorage.setItem('kara-token', response.data.token);
      localStorage.setItem(
        'kara-user',
        JSON.stringify(response.data.user)
      );

      alert('Welcome back to KARA MART!');
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Login failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />

      <main className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">K</div>

          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Sign in to your account</h1>
          <p className="auth-description">
            Access your account and continue shopping with KARA MART.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>
              Email Address
              <div className="auth-input-wrap">
                <Mail size={19} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            <label>
              Password
              <div className="auth-input-wrap">
                <LockKeyhole size={19} />
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
              </div>
            </label>

            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <div className="auth-footer">
            SHOP SMART. LIVE BETTER.
          </div>
        </div>
      </main>
    </>
  );
}

export default Login;