
import React, { useState, useEffect } from 'react';
import './DeliveryManagerEditprofile.css';

export default function DeliveryManagerEditProfile() {
  const [userProfile, setUserProfile] = useState({
    username: '',
    email: '',
    contact_number: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userId = localStorage.getItem('userId');
      console.log('Fetching profile for userId:', userId); // Debug log
      
      if (!userId) {
        setMessage('User not logged in. Please login again.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      const url = `http://localhost/Medigo/backend/api/Admin/editProfile.php?user_id=${userId}`;
      console.log('Fetching from URL:', url); // Debug log
      
      const response = await fetch(url);
      console.log('Response status:', response.status); // Debug log
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Response data:', data); // Debug log

      if (data.success && data.user) {
        setUserProfile({
          username: data.user.username || '',
          email: data.user.email || '',
          contact_number: data.user.contact_number || '',
          address: data.user.address || ''
        });
        setMessage('');
        setMessageType('');
      } else {
        setMessage(data.message || 'Failed to load profile');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage('Error loading profile: ' + error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage('');

    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        setMessage('User not logged in');
        setMessageType('error');
        setUpdating(false);
        return;
      }

      const response = await fetch('http://localhost/Medigo/backend/api/Admin/editProfile.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: parseInt(userId),
          ...userProfile
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage('Profile updated successfully!');
        setMessageType('success');
        
        // Update localStorage with new values
        if (userProfile.username) {
          localStorage.setItem('userName', userProfile.username);
        }
        if (userProfile.email) {
          localStorage.setItem('userEmail', userProfile.email);
        }
        
        // Dispatch custom event to notify navbar of profile update
        window.dispatchEvent(new CustomEvent('profileUpdated', {
          detail: {
            username: userProfile.username,
            email: userProfile.email
          }
        }));
        
        console.log('Profile updated and event dispatched'); // Debug log
        
      } else {
        setMessage(data.message || 'Failed to update profile');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Error updating profile');
      setMessageType('error');
    } finally {
      setUpdating(false);
    }
  };

  // Debug: Show what's in localStorage
  const debugInfo = () => {
    console.log('LocalStorage contents:');
    console.log('userId:', localStorage.getItem('userId'));
    console.log('userName:', localStorage.getItem('userName'));
    console.log('userEmail:', localStorage.getItem('userEmail'));
    console.log('userRole:', localStorage.getItem('userRole'));
  };

  useEffect(() => {
    debugInfo(); // Call on component mount
  }, []);

  if (loading) {
    return (
      <div className="delivery-edit-profile-container">
        <div className="delivery-loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div>
      <br/>
      <div className="delivery-edit-profile-container">
        <div className="delivery-edit-profile-card">
          <div className="delivery-profile-header">
            <div className="delivery-profile-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="white"/>
              </svg>
            </div>
            <h2>Edit Delivery Manager Profile</h2>
            <p>Update your personal information and delivery preferences</p>
          </div>
          
          {message && (
            <div className={`delivery-message ${messageType}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="delivery-edit-profile-form">
            <div className="delivery-form-group">
              <label htmlFor="username">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                </svg>
                Username *
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={userProfile.username}
                onChange={handleInputChange}
                required
                placeholder="Enter your username"
              />
            </div>

            <div className="delivery-form-group">
              <label htmlFor="email">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="currentColor"/>
                </svg>
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={userProfile.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="delivery-form-group">
              <label htmlFor="contact_number">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="currentColor"/>
                </svg>
                Contact Number
              </label>
              <input
                type="tel"
                id="contact_number"
                name="contact_number"
                value={userProfile.contact_number}
                onChange={handleInputChange}
                placeholder="Enter your contact number"
              />
            </div>

            <div className="delivery-form-group">
              <label htmlFor="address">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
                </svg>
                Delivery Address
              </label>
              <textarea
                id="address"
                name="address"
                value={userProfile.address}
                onChange={handleInputChange}
                placeholder="Enter your delivery address"
                rows="3"
              />
            </div>

            <div className="delivery-form-actions">
              <button 
                type="submit" 
                className="delivery-btn-update"
                disabled={updating}
              >
                {updating ? (
                  <>
                    <svg className="delivery-loading-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8Z" fill="currentColor"/>
                    </svg>
                    Updating...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z" fill="currentColor"/>
                    </svg>
                    Update Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}