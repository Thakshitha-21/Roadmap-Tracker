import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import '../styles/auth.css';
import { FaEye, FaEyeSlash, FaUser, FaEnvelope, FaLock, FaCheck, FaRocket, FaChartLine, FaTrophy, FaFire, FaUsers } from 'react-icons/fa';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const { username, email, password, confirmPassword } = formData;
    
    if (!username || !email || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    
    try {
      const result = await register(username, email, password);
      if (result.success) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const { password } = formData;
    if (password.length === 0) return { width: '0%', color: '#e2e8f0' };
    if (password.length < 6) return { width: '33%', color: '#fc8181' };
    if (password.length < 8) return { width: '66%', color: '#f6ad55' };
    return { width: '100%', color: '#48bb78' };
  };

  const strength = passwordStrength();

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <div className="auth-header">
          <div className="auth-logo">Start Your Journey</div>
          <div className="auth-tagline">Create your free account and begin tracking today</div>
        </div>
        
        <div className="auth-content">
          <div className="auth-success" style={{ display: 'none' }}>
            <FaRocket /> Join thousands of learners tracking their progress
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <FaUser style={{ marginRight: '8px' }} />
                Username
              </label>
              <input
                type="text"
                name="username"
                className="form-input"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <FaEnvelope style={{ marginRight: '8px' }} />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <FaLock style={{ marginRight: '8px' }} />
                Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
              
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{
                  height: '4px',
                  background: strength.color,
                  width: strength.width,
                  borderRadius: '2px',
                  transition: 'all 0.3s ease'
                }} />
                <div style={{
                  fontSize: '0.85rem',
                  color: '#718096',
                  marginTop: '0.5rem'
                }}>
                  {formData.password.length < 6 ? 'Weak' : 
                   formData.password.length < 8 ? 'Medium' : 'Strong'}
                </div>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <FaLock style={{ marginRight: '8px' }} />
                Confirm Password
              </label>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
              
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <div className="form-error">
                  <FaCheck /> Passwords do not match
                </div>
              )}
            </div>
            
            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            
            <div style={{ fontSize: '0.85rem', color: '#718096', textAlign: 'center', marginTop: '1.5rem' }}>
              By creating an account, you agree to our{' '}
              <a href="#" className="auth-link">Terms</a> and{' '}
              <a href="#" className="auth-link">Privacy Policy</a>
            </div>
          </form>
        </div>
        
        <div className="auth-footer">
          Already have an account?{' '}
          <RouterLink to="/login" className="auth-link">
            Sign in here
          </RouterLink>
        </div>
      </div>
    </div>
  );
};

export default Register;