import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './ForgotPassword.css';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [foundBaseUrl, setFoundBaseUrl] = useState('');

  // ... all your existing functions stay the same ...
  const testServerConnection = async () => {
    const urlsToTest = [
      'http://localhost/Medigo/backend/api',
      'http://localhost/medigo/backend/api',
      'http://localhost:80/Medigo/backend/api',
      'http://127.0.0.1/Medigo/backend/api',
      'http://127.0.0.1/medigo/backend/api'
    ];
    
    for (let baseUrl of urlsToTest) {
      const testUrl = `${baseUrl}/forgot-password-request.php`;
      try {
        const postResponse = await fetch(testUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: 'test@test.com' }),
        });
        
        if (postResponse.status === 200 || postResponse.status === 400) {
          try {
            const data = await postResponse.json();
            if (data.hasOwnProperty('success')) {
              setFoundBaseUrl(baseUrl);
              return baseUrl;
            }
          } catch (e) {
            // JSON parse error, try next URL
          }
        }
      } catch (err) {
        // Try next URL
      }
    }
    return null;
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    const baseUrl = await testServerConnection();
    
    if (!baseUrl) {
      setError('Cannot connect to server. Please ensure XAMPP is running and try again.');
      setLoading(false);
      return;
    }

    try {
      const url = `${baseUrl}/forgot-password-request.php`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const responseText = await response.text();
      const data = JSON.parse(responseText);
      
      if (data.success) {
        setSuccess('Verification code sent to your email. Please check your inbox.');
        setStep(2);
      } else {
        setError(data.message || 'Failed to send verification code');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    if (verificationCode.length !== 6) {
      setError('Please enter a valid 6-digit verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const baseUrl = foundBaseUrl || 'http://localhost/Medigo/backend/api';
      const response = await fetch(`${baseUrl}/verify-reset-code.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          code: verificationCode
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess('Code verified successfully. Please set your new password.');
        setStep(3);
      } else {
        setError(data.message || 'Invalid verification code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const baseUrl = foundBaseUrl || 'http://localhost/Medigo/backend/api';
      const response = await fetch(`${baseUrl}/reset-password.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          code: verificationCode,
          newPassword: newPassword
        }),
      });

      const responseText = await response.text();
      const data = JSON.parse(responseText);
      
      if (data.success) {
        setSuccess('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(data.message || 'Failed to reset password');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep(1);
    setVerificationCode('');
    setError('');
    setSuccess('');
  };

  const handleBackToCode = () => {
    setStep(2);
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  const handleResendCode = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const baseUrl = foundBaseUrl || 'http://localhost/Medigo/backend/api';
      const response = await fetch(`${baseUrl}/forgot-password-request.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess('New verification code sent to your email.');
        setVerificationCode('');
      } else {
        setError(data.message || 'Failed to resend verification code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      {/* OPTION 1: Medical Blue Theme */}
      <div 
        className="forgot-password-container" 
        style={{
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 50%, #e3f2fd 100%)',
          minHeight: '100vh'
        }}
      >
        {/* All your existing JSX content stays the same */}
        <div className="forgot-password-card">
          <div className="forgot-password-header">
            <h2>
              {step === 1 && 'Reset Password'}
              {step === 2 && 'Verify Code'}
              {step === 3 && 'New Password'}
            </h2>
            <p>
              {step === 1 && 'Enter your email address to receive a verification code'}
              {step === 2 && `Enter the 6-digit code sent to ${email}`}
              {step === 3 && 'Create your new password'}
            </p>
          </div>

          <div className="step-indicator">
            <div className={`step ${step >= 1 ? 'active' : 'inactive'}`}>1</div>
            <div className={`step-connector ${step >= 2 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 2 ? 'active' : 'inactive'}`}>2</div>
            <div className={`step-connector ${step >= 3 ? 'active' : ''}`}></div>
            <div className={`step ${step >= 3 ? 'active' : 'inactive'}`}>3</div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleSendCode} className="forgot-password-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Sending Code...
                  </>
                ) : (
                  'Send Verification Code'
                )}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyCode} className="forgot-password-form">
              <div className="form-group">
                <label htmlFor="code">Verification Code</label>
                <input
                  type="text"
                  id="code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength="6"
                  required
                  disabled={loading}
                  className="verification-input"
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>
              <div className="button-group">
                <button 
                  type="button" 
                  onClick={handleBackToEmail}
                  className="btn-link"
                >
                  Change Email
                </button>
                <button 
                  type="button" 
                  onClick={handleResendCode}
                  disabled={loading}
                  className="btn-link"
                >
                  Resend Code
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleResetPassword} className="forgot-password-form">
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 8 characters)"
                  required
                  disabled={loading}
                  minLength="8"
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  required
                  disabled={loading}
                  minLength="8"
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Resetting Password...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>
              <button 
                type="button" 
                onClick={handleBackToCode}
                className="btn-secondary"
              >
                Back to Verification
              </button>
            </form>
          )}

          <div className="forgot-password-links">
            <a href="/login">← Back to Login</a>
            <span> | </span>
            <a href="/signup">Create Account</a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}