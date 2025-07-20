
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Signup.css';

export default function Signup() {
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;
    if (password !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    formData.append('role', 'customer');

    fetch('http://localhost:8000/api/Login/signup.php', {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(result => {
        alert(result.message);
        if (result.message === 'User registered successfully') {
          navigate('/login');
        }
      })
      .catch(err => {
        alert('Error: ' + err);
      });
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
          <form className="Signupform"  onSubmit={handleSubmit}>
            <div className="signup-field">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" name="name" placeholder="Enter your name" required />
            </div>
            <div className="signup-field">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" placeholder="Enter your email" required />
            </div>
            <div className="signup-field">
              <label htmlFor="password">Password</label>
              <input type="password" id="password" name="password" placeholder="Enter your password" required />
            </div>
            <div className="signup-field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm your password" required />
            </div>
            <div className="signup-field">
              <label htmlFor="address">Address</label>
              <input type="text" id="address" name="address" placeholder="Enter your address" required />
            </div>
            <input type="hidden" name="role" value="customer" />
            <button type="submit" className="signup-btn">Sign Up</button>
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
