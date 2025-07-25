import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Signup.css';

export default function Signup() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [userName, setUserName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    
    const form = e.target;
    const formData = new FormData(form);
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;
    const tel_no = form.tel_no.value;
    const name = form.name.value;
    
    // Validate passwords match
    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      setIsSubmitting(false);
      return;
    }
    
    // Basic phone number validation (should contain only digits, spaces, hyphens, or plus sign)
    const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,15}$/;
    if (!phoneRegex.test(tel_no)) {
      alert('Please enter a valid phone number (10-15 digits)');
      setIsSubmitting(false);
      return;
    }
    
    formData.append('role', 'customer');

    fetch('http://localhost/Medigo/backend/api/Login/signup.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(result => {
        if (result.message === 'User registered successfully') {
          setUserName(name);
          setShowSuccess(true);
          setIsSubmitting(false);
          
          // Auto redirect after 3 seconds
          setTimeout(() => {
            navigate('/login');
          }, 5000);
        } else {
          alert(result.message);
          setIsSubmitting(false);
        }
      })
      .catch(err => {
        alert('Error: ' + err);
        setIsSubmitting(false);
      });
  }

  const handleGoToLogin = () => {
    navigate('/login');
  };

  const handleStayOnPage = () => {
    setShowSuccess(false);
    setUserName('');
    // Reset form
    document.querySelector('.Signupform').reset();
  };

  if (showSuccess) {
    return (
      <div>
        <Navbar/>
        <div style={{
          position: 'relative',
          minHeight: '60vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundImage: "url('/images/imghome.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          overflow: 'hidden'
        }}>
          <div className="home-bg-overlay"></div>
          <div className='content'>
            <div className="success-container">
              <div className="success-icon">✅</div>
              <h2 className="success-title">Account Created Successfully!</h2>
              <p className="success-message">
                Welcome to Medigo, <strong>{userName}</strong>!<br/>
                Your account has been created successfully.
              </p>
              <div className="success-info">
                <p>🎉 You can now access all our pharmaceutical services</p>
                <p>📧 Check your email for any welcome information</p>
                <p>🔐 Use your credentials to login</p>
              </div>
              <div className="success-actions">
                <button 
                  className="primary-btn" 
                  onClick={handleGoToLogin}
                >
                  Go to Login
                </button>
                <button 
                  className="secondary-btn" 
                  onClick={handleStayOnPage}
                >
                  Create Another Account
                </button>
              </div>
              <div className="auto-redirect">
                <p>You will be redirected to login in <span className="countdown">5</span> seconds...</p>
              </div>
            </div>
          </div>
        </div>
        <Footer/>
      </div>
    );
  }

  return (
    <div>
      <Navbar/>
      <div style={{
        position: 'relative',
        minHeight: '60vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: "url('/images/imghome.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden'
      }}>
        <div className="home-bg-overlay"></div>
        <div className='content'>
          <br/><br/>
          <form className="Signupform" onSubmit={handleSubmit}>
            <div className="signup-field">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" name="name" placeholder="Enter your name" required disabled={isSubmitting} />
            </div>
            <div className="signup-field">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" placeholder="Enter your email" required disabled={isSubmitting} />
            </div>
            <div className="signup-field">
              <label htmlFor="password">Password</label>
              <input type="password" id="password" name="password" placeholder="Enter your password" required disabled={isSubmitting} />
            </div>
            <div className="signup-field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm your password" required disabled={isSubmitting} />
            </div>
            <div className="signup-field">
              <label htmlFor="address">Address</label>
              <input type="text" id="address" name="address" placeholder="Enter your address" required disabled={isSubmitting} />
            </div>
            <div className="signup-field">
              <label htmlFor="tel_no">Phone Number</label>
              <input type="tel" id="tel_no" name="tel_no" placeholder="Enter your phone number" required disabled={isSubmitting} />
            </div>
            <input type="hidden" name="role" value="customer" />
            <button type="submit" className="signup-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Creating Account...' : 'Sign Up'}
            </button>
            <div className="signup-links">
              <span className="login-link">
                Already have an account? <a href="/login">Login</a>
              </span>
            </div>
          </form>
          <br/><br/>
        </div>
      </div>
      <Footer/>
    </div>
  );
}