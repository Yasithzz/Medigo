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
  const [userInfo, setUserInfo] = useState({});
  
  const [verifyForm, setVerifyForm] = useState({
    email: '',
    code: ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Function to fetch latest user data from database
  const fetchLatestUserData = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/login');
        return;
      }

      console.log('Fetching user data for userId:', userId);
      const response = await fetch(`http://localhost/Medigo/backend/api/Admin/editProfile.php?user_id=${userId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched user data:', data);

      if (data.success && data.user) {
        // Update localStorage with latest data
        localStorage.setItem('userEmail', data.user.email);
        localStorage.setItem('userName', data.user.username);
        
        // Update state
        setUserEmail(data.user.email);
        setUserInfo(data.user);
        setVerifyForm(prev => ({ ...prev, email: data.user.email }));
        
        console.log('Latest user data fetched:', data.user);
        return data.user;
      }
    } catch (error) {
      console.error('Error fetching latest user data:', error);
      // Fallback to localStorage data
      const fallbackEmail = localStorage.getItem('userEmail');
      const fallbackName = localStorage.getItem('userName');
      
      if (fallbackEmail) {
        setUserEmail(fallbackEmail);
        setVerifyForm(prev => ({ ...prev, email: fallbackEmail }));
        setUserInfo({ username: fallbackName, email: fallbackEmail });
      }
    }
    return null;
  };

  useEffect(() => {
    // Check authentication
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    
    if (!userId || !userName) {
      navigate('/login');
      return;
    }
    
    // Fetch latest user data when component mounts
    fetchLatestUserData();
    
    // Listen for profile updates
    const handleProfileUpdate = () => {
      console.log('Profile update detected, fetching latest data...');
      fetchLatestUserData();
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    
    // Cleanup
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, [navigate]);

  // Also check for localStorage changes periodically (fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      const currentEmail = localStorage.getItem('userEmail') || '';
      if (currentEmail !== userEmail && currentEmail) {
        setUserEmail(currentEmail);
        setVerifyForm(prev => ({ ...prev, email: currentEmail }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [userEmail]);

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
      // Fetch latest email before sending verification code
      const latestUser = await fetchLatestUserData();
      const emailToUse = latestUser ? latestUser.email : userEmail;

      console.log('Requesting verification code for email:', emailToUse);

      const response = await fetch('http://localhost/Medigo/backend/api/change-password-request.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: emailToUse
        })
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Verification code response:', data);

      if (data.success) {
        setShowSuccessMessage(true);
        setTimeout(() => {
          setShowSuccessMessage(false);
        }, 5000);
      } else {
        alert(data.message || 'Failed to send verification code. Please try again.');
      }
    } catch (error) {
      console.error('Error requesting verification code:', error);
      alert('Error sending verification code. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCodeAndChangePassword = async () => {
    if (!verifyForm.code || verifyForm.code.length !== 6) {
      alert('Please enter a valid 6-digit verification code');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);

    try {
      // Fetch latest user data before changing password
      await fetchLatestUserData();

      console.log('Updating password for email:', userEmail);
      console.log('Verification code:', verifyForm.code);

      const response = await fetch('http://localhost/Medigo/backend/api/update-user-password.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          code: verifyForm.code,
          current_password: passwordForm.currentPassword,
          new_password: passwordForm.newPassword
        })
      });

      console.log('Update password response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Update password response:', data);

      if (data.success) {
        alert('Password updated successfully!');
        setStep('verify');
        setVerifyForm({ email: userEmail, code: '' });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPasswordStrength(null);
        
        // Fetch latest data after password change
        setTimeout(() => {
          fetchLatestUserData();
        }, 1000);
      } else {
        alert(data.message || 'Failed to update password. Please try again.');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      // More detailed error message
      if (error.message.includes('HTTP error')) {
        alert('Server connection error. Please ensure XAMPP is running and try again.');
      } else {
        alert('Error updating password. Please check your connection and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!verifyForm.code || verifyForm.code.length !== 6) {
      alert('Please enter a valid 6-digit verification code');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Verifying code for email:', userEmail);
      console.log('Code:', verifyForm.code);

      const response = await fetch('http://localhost/Medigo/backend/api/verify-change-code.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          code: verifyForm.code
        })
      });

      console.log('Verify code response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Verify code response:', data);

      if (data.success) {
        setStep('password');
      } else {
        alert(data.message || 'Invalid verification code. Please try again.');
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      alert('Error verifying code. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="reset-password-header">
          <h2>Change Password</h2>
          <p>
            {step === 'verify' 
              ? `We'll send a verification code to your email: ${userEmail}` 
              : 'Enter your current password and choose a new one'
            }
          </p>
          {userInfo.username && (
            <p className="user-info">Account: {userInfo.username}</p>
          )}
        </div>

        {step === 'verify' && (
          <div className="verify-section">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={verifyForm.email}
                onChange={handleVerifyChange}
                disabled
                className="email-display"
              />
              <small className="email-note">
                This is your current registered email. Update it in your profile if needed.
              </small>
            </div>

            <div className="form-group">
              <label>Verification Code</label>
              <input
                type="text"
                name="code"
                value={verifyForm.code}
                onChange={handleVerifyChange}
                placeholder="Enter 6-digit code"
                maxLength="6"
                className="verification-input"
              />
            </div>

            <div className="button-group">
              <button 
                onClick={requestVerificationCode} 
                disabled={isLoading}
                className="send-code-btn"
              >
                {isLoading ? 'Sending...' : 'Send Verification Code'}
              </button>
              
              {verifyForm.code && (
                <button 
                  onClick={verifyCode} 
                  disabled={isLoading}
                  className="verify-btn"
                >
                  {isLoading ? 'Verifying...' : 'Verify Code'}
                </button>
              )}
            </div>

            {showSuccessMessage && (
              <div className="success-message">
                Verification code sent to {userEmail}
              </div>
            )}
          </div>
        )}

        {step === 'password' && (
          <div className="password-section">
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your current password"
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password (min 8 characters)"
              />
              {passwordStrength && (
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
                    {passwordStrength.text}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm your new password"
              />
            </div>

            <div className="button-group">
              <button 
                onClick={() => setStep('verify')} 
                className="back-btn"
              >
                Back
              </button>
              <button 
                onClick={verifyCodeAndChangePassword} 
                disabled={isLoading}
                className="update-password-btn"
              >
                {isLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}