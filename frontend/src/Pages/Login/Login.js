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
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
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
     // Update around line 32-35:
      .then(result => {
        if (result.status === 'success') {
          localStorage.setItem('userRole', result.role);
          localStorage.setItem('userName', result.name);
          localStorage.setItem('userEmail', result.email);
          localStorage.setItem('userId', result.user_id); // ADD THIS LINE
          if (result.role === 'super_admin' || result.role === 'superadmin') {
            navigate('/admin-dashboard');
          } else {
            // Remove userRole for non-super_admins and redirect to home
            localStorage.removeItem('userRole');
            navigate('/');
          }
        } else {
          setErrorMessage(result.message || 'Login failed');
          setShowError(true);
          setTimeout(() => setShowError(false), 3000);
        }
      })
      .catch(err => {
        setErrorMessage('Error: ' + err.message);
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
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
        <div className='content'>
          {showError && (
            <div className="error-popup">
              <span className="error-message">{errorMessage}</span>
              <button className="error-close" onClick={() => setShowError(false)}>×</button>
            </div>
          )}
          <div className="login-content">
            <form className="login-form" onSubmit={handleSubmit}>
              <h2 className="login-title">Login</h2>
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
                />
              </div>
              <button type="submit" className="login-btn">Login</button>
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
