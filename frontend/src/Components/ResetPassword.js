import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ResetPassword.css';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('verify');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  
  const [verifyForm, setVerifyForm] = useState({
    email: '',
    code: ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    const userName = localStorage.getItem('userName');
    
    if (!email || !userName) {
      navigate('/Login');
      return;
    }
    
    setUserEmail(email);
    setVerifyForm(prev => ({ ...prev, email: email }));
  }, [navigate]);

  const checkPasswordStrength = (password) => {
    const criteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    const score = Object.values(criteria).filter(Boolean).length;
    
    if (score < 2) return { text: 'Weak', color: '#ff4444', percentage: 25 };
    if (score < 4) return { text: 'Medium', color: '#ffaa00', percentage: 60 };
    return { text: 'Strong', color: '#00aa00', percentage: 100 };
  };

  const handleVerifyChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'code') {
      const numericValue = value.replace(/\D/g, '').slice(0, 6);
      setVerifyForm({ ...verifyForm, [name]: numericValue });
    } else {
      setVerifyForm({ ...verifyForm, [name]: value });
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm({ ...passwordForm, [name]: value });
    
    if (name === 'newPassword') {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  const requestVerificationCode = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost/Medigo/backend/api/change-password-request.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setShowSuccessMessage(true);
        setTimeout(() => {
          setShowSuccessMessage(false);
        }, 5000);
      } else {
        alert(data.message || 'Failed to send verification code. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    
    if (!verifyForm.code || verifyForm.code.length !== 6) {
      alert('Please enter a valid 6-digit code!');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost/Medigo/backend/api/verify-change-code.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: verifyForm.email,
          code: verifyForm.code
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setStep('change');
      } else {
        alert(data.message || 'Invalid verification code. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert('New password must be at least 8 characters long!');
      return;
    }

    if (!passwordStrength || passwordStrength.percentage < 60) {
      if (!window.confirm('Your new password is weak. Do you want to continue?')) {
        return;
      }
    }

    setIsLoading(true);

    try {
      console.log('Sending password update request...');
      
      const response = await fetch('http://localhost/Medigo/backend/api/update-user-password.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: verifyForm.email,
          code: verifyForm.code,
          current_password: passwordForm.currentPassword,
          new_password: passwordForm.newPassword
        })
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Response data:', data);

      if (data.success) {
        setStep('success');
        
        setTimeout(() => {
          navigate('/admin-dashboard');
        }, 5000);
      } else {
        alert(data.message || 'Failed to change password. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const goToDashboard = () => {
    navigate('/admin-dashboard');
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="reset-password-header">
          <h2>🔐 Change Password</h2>
          <div className="step-indicator">
            <div className={`step ${step === 'verify' ? 'active' : step !== 'verify' ? 'completed' : ''}`}>
              {step !== 'verify' ? '✓' : '1'}
            </div>
            <div className={`step ${step === 'change' ? 'active' : step === 'success' ? 'completed' : ''}`}>
              {step === 'success' ? '✓' : step === 'change' ? '2' : '2'}
            </div>
          </div>
        </div>

        {showSuccessMessage && (
          <div className="success-message">
            ✅ Verification code sent to your email! Check your inbox.
          </div>
        )}

        {step === 'verify' && (
          <div className="reset-form">
            <h3>Step 1: Email Verification</h3>
            <p>For security, we need to verify your identity before changing your password.</p>
            <p><strong>Email:</strong> {userEmail}</p>
            
            <div className="verification-section">
              <button 
                onClick={requestVerificationCode}
                disabled={isLoading}
                className="submit-button"
                style={{ marginBottom: '20px' }}
              >
                {isLoading ? '📧 Sending...' : '📧 Send Verification Code'}
              </button>
            </div>

            <form onSubmit={handleVerifySubmit}>
              <div className="form-group">
                <label htmlFor="code">Verification Code</label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  value={verifyForm.code}
                  onChange={handleVerifyChange}
                  required
                  placeholder="000000"
                  className="form-input code-input"
                  maxLength="6"
                  pattern="\d{6}"
                />
                <small>Enter the 6-digit code sent to your email</small>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={() => navigate('/admin-dashboard')}
                  className="back-button"
                >
                  ← Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading || verifyForm.code.length !== 6}
                  className="submit-button"
                >
                  {isLoading ? '🔍 Verifying...' : '🔍 Verify Code'}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'change' && (
          <form onSubmit={handlePasswordSubmit} className="reset-form">
            <h3>Step 2: Update Your Password</h3>
            <p>Enter your current password and create a new secure password.</p>
            
            <div className="form-group">
              <label htmlFor="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                required
                placeholder="Enter your current password"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <div className="password-input-container">
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Enter new password"
                  className="form-input"
                  minLength="8"
                />
                {passwordForm.newPassword && passwordStrength && passwordStrength.percentage >= 60 && (
                  <span className="password-check">✓</span>
                )}
              </div>
              {passwordStrength && passwordForm.newPassword && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className="strength-fill" 
                      style={{ 
                        width: `${passwordStrength.percentage}%`, 
                        backgroundColor: passwordStrength.color 
                      }}
                    ></div>
                  </div>
                  <span style={{ color: passwordStrength.color }}>
                    Password Strength: {passwordStrength.text}
                    {passwordStrength.percentage >= 60 && ' ✓'}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <div className="password-input-container">
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  placeholder="Confirm new password"
                  className="form-input"
                />
                {passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword && (
                  <span className="password-check">✓</span>
                )}
              </div>
              {passwordForm.confirmPassword && (
                <small className={passwordForm.newPassword === passwordForm.confirmPassword ? 'match' : 'no-match'}>
                  {passwordForm.newPassword === passwordForm.confirmPassword ? '✅ Passwords match' : '❌ Passwords do not match'}
                </small>
              )}
            </div>

            <div className="password-requirements">
              <p><strong>Password Requirements:</strong></p>
              <ul>
                <li className={passwordForm.newPassword.length >= 8 ? 'met' : ''}>
                  {passwordForm.newPassword.length >= 8 ? '✓' : '○'} At least 8 characters
                </li>
                <li className={/[A-Z]/.test(passwordForm.newPassword) ? 'met' : ''}>
                  {/[A-Z]/.test(passwordForm.newPassword) ? '✓' : '○'} One uppercase letter
                </li>
                <li className={/[a-z]/.test(passwordForm.newPassword) ? 'met' : ''}>
                  {/[a-z]/.test(passwordForm.newPassword) ? '✓' : '○'} One lowercase letter
                </li>
                <li className={/[0-9]/.test(passwordForm.newPassword) ? 'met' : ''}>
                  {/[0-9]/.test(passwordForm.newPassword) ? '✓' : '○'} One number
                </li>
              </ul>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                onClick={() => setStep('verify')}
                className="back-button"
              >
                ← Back
              </button>
              <button 
                type="submit" 
                disabled={isLoading || passwordForm.newPassword !== passwordForm.confirmPassword}
                className="submit-button"
              >
                {isLoading ? '🔄 Updating...' : '🔄 Update Password'}
              </button>
            </div>
          </form>
        )}

        {step === 'success' && (
          <div className="success-screen">
            <div className="success-animation">
              <div className="checkmark-container">
                <div className="checkmark">✓</div>
              </div>
            </div>
            <h3>Password Updated Successfully! ✓</h3>
            <p>Your password has been updated in the user table successfully.</p>
            <div className="success-details">
              <div className="success-item">
                ✓ Password updated in user table
              </div>
              <div className="success-item">
                ✓ Account security enhanced
              </div>
              <div className="success-item">
                ✓ Session remains active
              </div>
            </div>
            <div className="success-actions">
              <button 
                onClick={goToDashboard}
                className="success-button"
              >
                ✓ Return to Dashboard
              </button>
            </div>
            <p className="auto-redirect">
              Redirecting to dashboard in 5 seconds...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}