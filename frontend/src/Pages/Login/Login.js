import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Role-based navigation mapping - CORRECTED TO MATCH SIDEBAR EXPECTATIONS
  const roleRoutes = {
    'super_admin': '/admin-dashboard',
    'delivery_manager': '/delivery-dashboard',
    'inventory_manager': '/inventory-dashboard',
    'order_manager': '/order-dashboard',
    'customer': '/customer-dashboard'
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    fetch('http://localhost/Medigo/backend/api/Login/login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        password: password.trim()
      })
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Login failed');
        }
        return data;
      })
      .then(result => {
        console.log('Login response:', result);
        
        if (result.status === 'success' && result.user) {
          // Store user data in localStorage
          localStorage.setItem('userRole', result.user.role);
          localStorage.setItem('userName', result.user.name);
          localStorage.setItem('userEmail', result.user.email);
          localStorage.setItem('userId', result.user.user_id);
          localStorage.setItem('login_token', result.user.login_token);
          localStorage.setItem('isLoggedIn', 'true');
          
          // Store dashboard info
          if (result.dashboard) {
            localStorage.setItem('userTheme', result.dashboard.theme);
            localStorage.setItem('userPermissions', JSON.stringify(result.dashboard.permissions));
          }
          
          console.log('User role:', result.user.role);
          console.log('Navigating to:', roleRoutes[result.user.role]);
          
          // Navigate based on user role
          const dashboardRoute = roleRoutes[result.user.role];
          if (dashboardRoute) {
            navigate(dashboardRoute, { replace: true });
          } else {
            console.warn('Unknown role:', result.user.role);
            // Fallback to redirect_url from response or home
            navigate(result.redirect_url || '/', { replace: true });
          }
        } else {
          setErrorMessage(result.message || 'Login failed');
          setShowError(true);
          setTimeout(() => setShowError(false), 5000);
        }
      })
      .catch(err => {
        console.error('Login error:', err);
        setErrorMessage(err.message || 'Connection error. Please check if XAMPP is running.');
        setShowError(true);
        setTimeout(() => setShowError(false), 5000);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div>
      <Navbar />
    
      <div style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundImage: "url('/images/imghome.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden'
      }}>
        <div className="home-bg-overlay"></div>
          <br/><br/><br/><br/>  <br/><br/>
        <div className='content'>
          {showError && (
            <div className="error-popup">
              <div className="error-icon">
                ⚠️
              </div>
              <div className="error-content">
                <div className="error-title">Login Failed</div>
                <div className="error-message">{errorMessage}</div>
              </div>
              <button className="error-close" onClick={() => setShowError(false)}>
                ×
              </button>
            </div>
          )}
          <div className="login-content">
            <form className="login-form" onSubmit={handleSubmit}>
              <h2 className="login-title">Login</h2>
              
              {/* Test Accounts Info */}
              <div style={{
                background: 'rgba(255,255,255,0.1)',
                padding: '10px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '12px',
                color: '#fff'
              }}>
                <strong>Test Accounts:</strong><br/>
                Super Admin: admin@test.com / admin123<br/>
                Delivery: delivery@test.com / delivery123<br/>
                Customer: customer@test.com / customer123
              </div>
              
              <div className="login-field">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="login-field">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
              <div className="login-links">
                <span className="forgot-link">
                  <a href="/forgot-password">Forgot Password?</a>
                </span>
                <span className="signup-link">
                  Don't have an account? <a href="/signup">Create Account</a>
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}