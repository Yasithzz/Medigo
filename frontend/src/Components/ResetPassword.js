import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ResetPassword.css';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);
  const [userInfo, setUserInfo] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  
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

      const response = await fetch(`http://localhost/Medigo/backend/api/Admin/editProfile.php?user_id=${userId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched user data:', data);

      if (data.success && data.user) {
        setUserInfo(data.user);
        return data.user;
      }
    } catch (error) {
      console.error('Error fetching latest user data:', error);
      const fallbackName = localStorage.getItem('userName');
      setUserInfo({ username: fallbackName });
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

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm({ ...passwordForm, [name]: value });
    
    if (name === 'newPassword') {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  const changePassword = async () => {
    if (!passwordForm.currentPassword) {
      alert('Please enter your current password');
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
      const userId = localStorage.getItem('userId');
      const response = await fetch('http://localhost/Medigo/backend/api/change-current-password.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          user_id: userId,
          current_password: passwordForm.currentPassword,
          new_password: passwordForm.newPassword
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTTP error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setMessage('Password updated successfully!');
        setMessageType('success');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPasswordStrength(null);
        // Hide success message after 3 seconds
        setTimeout(() => {
          setMessage('');
          setMessageType('');
        }, 3000);
      } else {
        alert(data.message || 'Failed to update password. Please check your current password and try again.');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      if (error.message.includes('HTTP error')) {
        alert('Server connection error. Please ensure XAMPP is running and try again.');
      } else {
        alert('Error updating password. Please check your connection and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="reset-password-container">
      <br/><br/>
      <div className="reset-password-card">
        <div className="reset-password-header">
          <h2>Change Password</h2>
          <p>Enter your current password and choose a new one</p>
          {userInfo.username && (
            <p className="user-info">Account: {userInfo.username}</p>
          )}
          {message && (
            <div className={`message ${messageType}`}>
              {message}
            </div>
          )}
        </div>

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
              onClick={changePassword} 
              disabled={isLoading}
              className="update-password-btn"
            >
              {isLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}