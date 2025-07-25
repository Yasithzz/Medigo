

import React, { useState } from 'react';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Resetpassword.css';

export default function Resetpassword() {
  const [step, setStep] = useState(1); // 1: email, 2: otp+new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setError('');
    // Here you would send the OTP to the user's email
    setStep(2);
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    if (!otp || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    // Here you would verify the OTP and reset the password
    alert('Password reset successful!');
    // Optionally redirect to login page
  };

  return (
    <div>
      <Navbar />
      <div
        style={{
          position: 'relative',
          minHeight: '60vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundImage: "url('/images/imghome.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          overflow: 'hidden',
        }}
      >
        <div className="home-bg-overlay"></div>
        <div className="content">
          <div className="resetpw-container">
            <h2 className="resetpw-title">Reset Your Password</h2>
            {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}
            {step === 1 && (
              <form className="resetpw-form" onSubmit={handleEmailSubmit}>
                <div className="resetpw-field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="resetpw-btn">Send OTP</button>
              </form>
            )}
            {step === 2 && (
              <form className="resetpw-form" onSubmit={handleResetSubmit}>
                <div className="resetpw-field">
                  <label htmlFor="otp">OTP Code</label>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    placeholder="Enter the OTP sent to your email"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    required
                  />
                </div>
                <div className="resetpw-field">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="resetpw-field">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="resetpw-btn">Reset Password</button>
              </form>
            )}
            <div className="resetpw-links">
              <a href="/login">Back to Login</a>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
