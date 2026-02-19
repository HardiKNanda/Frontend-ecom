import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FaEnvelope, FaLock, FaArrowRight } from 'react-icons/fa';
import './AuthModern.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(formData);
      toast.success('Login successful!');
      const userRole = data?.role || 'CUSTOMER';
      if (userRole === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modern-container">
      <div className="auth-split-layout">
        <div className="auth-brand-section">
          <div className="brand-content">
            <h1>Welcome Back!</h1>
            <p>Login to access your account and continue shopping</p>
            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Track your orders</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Save your favorites</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Fast checkout</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-container">
            <Link to="/" className="back-home-link">
              ← Back to Home
            </Link>
            
            <h2>Login to UrbanWear</h2>
            <p className="auth-subtitle">Enter your credentials to continue</p>

            <form onSubmit={handleSubmit} className="auth-form-modern">
              <div className="input-group-modern">
                <label>Email Address</label>
                <div className="input-with-icon">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="input-field"
                  />
                </div>
              </div>

              <div className="input-group-modern">
                <label>Password</label>
                <div className="input-with-icon">
                  <FaLock className="input-icon" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={loading}>
                {loading ? 'Logging in...' : (
                  <>
                    Login <FaArrowRight />
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Don't have an account? <Link to="/register" className="auth-link-modern">Sign up</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
