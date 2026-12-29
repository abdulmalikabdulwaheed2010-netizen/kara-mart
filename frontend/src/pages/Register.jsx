import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  ArrowRight
} from 'lucide-react';
import Header from '../components/Header.jsx';
import api from '../services/api';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/auth/register', formData);

      localStorage.setItem('kara-token', response.data.token);
      localStorage.setItem(
        'kara-user',
        JSON.stringify(response.data.user)
      );

      alert('Welcome to KARA MART! Registration successful.');
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />

      <main className="auth-page register-page">
        <div className="auth-card register-card">
          <div className="auth-logo">K</div>

          <span className="auth-eyebrow">JOIN OUR COMMUNITY</span>
          <h1>Create Your Account</h1>
          <p className="auth-description">
            Join KARA MART and discover a smarter way to shop.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>
              Full Name
              <div className="auth-input-wrap">
                <User size={19} />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  minLength="2"
                  required
                />
              </div>
            </label>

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
              Phone Number
              <div className="auth-input-wrap">
                <Phone size={19} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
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
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength="8"
                  required
                />
              </div>
            </label>

            <label>
              Confirm Password
              <div className="auth-input-wrap">
                <LockKeyhole size={19} />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>
            </label>

            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign In</Link>
          </p>

          <div className="auth-footer">
            SHOP SMART. LIVE BETTER.
          </div>
        </div>
      </main>
    </>
  );
}

export default Register;