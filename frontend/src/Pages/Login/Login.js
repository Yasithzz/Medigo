import React from 'react';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Login.css';

export default function Login() {
  return (
    <div>
        <Navbar/>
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
    
      
      <div className="login-content">
        <form className="login-form">
          <h2 className="login-title">Login</h2>
          <div className="login-field">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" placeholder="Enter your email" required />
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" name="password" placeholder="Enter your password" required />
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
      <Footer/>
    </div>
  );
}
