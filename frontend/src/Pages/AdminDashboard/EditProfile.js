import React, { useState, useEffect } from 'react';
import './EditProfile.css';

export default function EditProfile() {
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
      const userId = localStorage.getItem('userId'); // CHANGED FROM 'user_id'
      if (!userId) {
        setMessage('User not logged in');
        setMessageType('error');
        setLoading(false);
        return;
      }

      const response = await fetch(`http://localhost/Medigo/backend/api/Admin/editProfile.php?user_id=${userId}`);
      const data = await response.json();

      if (data.success) {
        setUserProfile({
          username: data.user.username || '',
          email: data.user.email || '',
          contact_number: data.user.contact_number || '',
          address: data.user.address || ''
        });
      } else {
        setMessage(data.message || 'Failed to load profile');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage('Error loading profile');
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
      const userId = localStorage.getItem('userId'); // CHANGED FROM 'user_id'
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
        // Update localStorage if username changed
        if (userProfile.username) {
          localStorage.setItem('userName', userProfile.username); // CHANGED TO 'userName'
        }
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

  if (loading) {
    return (
      <div className="edit-profile-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div>
      <br/>
    <div className="edit-profile-container">
      <div className="edit-profile-card">
        <h2>Edit Profile</h2>
        
        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="edit-profile-form">
          <div className="form-group">
            <label htmlFor="username">Username *</label>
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

          <div className="form-group">
            <label htmlFor="email">Email *</label>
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

          <div className="form-group">
            <label htmlFor="contact_number">Contact Number</label>
            <input
              type="tel"
              id="contact_number"
              name="contact_number"
              value={userProfile.contact_number}
              onChange={handleInputChange}
              placeholder="Enter your contact number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={userProfile.address}
              onChange={handleInputChange}
              placeholder="Enter your address"
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn-update"
              disabled={updating}
            >
              {updating ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}