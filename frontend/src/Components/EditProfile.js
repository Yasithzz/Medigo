import React, { useState, useEffect } from 'react';
import './EditProfile.css';

export default function EditProfile({ userRole = 'user', title = 'Edit Profile', description = 'Update your personal information' }) {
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
  const [fieldErrors, setFieldErrors] = useState({});

  // Role-specific configuration
  const roleConfig = {
    super_admin: {
      title: 'Edit Admin Profile',
      description: 'Update your administrative information and settings',
      color: '#3498db',
      addressLabel: 'Office Address'
    },
    delivery_manager: {
      title: 'Edit Delivery Manager Profile',
      description: 'Update your personal information and delivery preferences',
      color: '#150b07ff',
      addressLabel: 'Delivery Address'
    },
    order_manager: {
      title: 'Edit Order Manager Profile',
      description: 'Update your profile information and order management settings',
      color: '#1976d2',
      addressLabel: 'Work Address'
    },
    inventory_manager: {
      title: 'Edit Inventory Manager Profile',
      description: 'Update your profile information and inventory management settings',
      color: '#9b59b6',
      addressLabel: 'Warehouse Address'
    },
    customer: {
      title: 'Edit Customer Profile',
      description: 'Update your personal information and delivery preferences',
      color: '#0d3d43',
      addressLabel: 'Delivery Address'
    },
    default: {
      title: title,
      description: description,
      color: '#34495e',
      addressLabel: 'Address'
    }
  };

  const config = roleConfig[userRole] || roleConfig.default;

  useEffect(() => {
    fetchUserProfile();
    debugLocalStorage();
  }, []);

  // Debug localStorage contents
  const debugLocalStorage = () => {
    console.log('=== DEBUG LOCALSTORAGE ===');
    console.log('userId:', localStorage.getItem('userId'));
    console.log('userName:', localStorage.getItem('userName'));
    console.log('userEmail:', localStorage.getItem('userEmail'));
    console.log('userRole:', localStorage.getItem('userRole'));
    console.log('All localStorage keys:', Object.keys(localStorage));
    console.log('========================');
  };

  // Validation functions
  const validateContactNumber = (contactNumber) => {
    if (!contactNumber) return null; // Optional field
    
    // Remove any spaces, dashes, or other non-digit characters
    const cleanNumber = contactNumber.replace(/\D/g, '');
    
    // Check if it's exactly 10 digits
    if (cleanNumber.length !== 10) {
      return 'Contact number must be exactly 10 digits';
    }
    
    return null; // Valid - any 10-digit number is acceptable
  };

  const validateForm = () => {
    const errors = {};
    
    // Validate username
    if (!userProfile.username || userProfile.username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters long';
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!userProfile.email || !emailRegex.test(userProfile.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Validate contact number
    const contactError = validateContactNumber(userProfile.contact_number);
    if (contactError) {
      errors.contact_number = contactError;
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchUserProfile = async () => {
    try {
      const userId = localStorage.getItem('userId');
      console.log('Fetching profile for userId:', userId);
      
      if (!userId) {
        setMessage('Please log in to access your profile.');
        setMessageType('error');
        setLoading(false);
        return;
      }

      const url = `http://localhost/Medigo/backend/api/editProfile.php?user_id=${userId}`;
      console.log('Fetching from URL:', url);
      
      // Add timeout and better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response text:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.log('Non-JSON response:', responseText);
        throw new Error('Server returned an invalid response. Please try again.');
      }
      
      const data = await response.json();
      console.log('Response data:', data);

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
        setMessage(data.message || 'Unable to load your profile. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      
      // More specific and professional error messages
      if (error.name === 'AbortError') {
        setMessage('Request timed out. Please check your internet connection and try again.');
      } else if (error.message.includes('Failed to fetch')) {
        setMessage('Unable to connect to the server. Please ensure you have an active internet connection.');
      } else if (error.message.includes('HTTP 404')) {
        setMessage('Service temporarily unavailable. Please contact support if this continues.');
      } else if (error.message.includes('HTTP 500')) {
        setMessage('Internal server error. Please try again later or contact support.');
      } else {
        setMessage('An unexpected error occurred while loading your profile. Please try again.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Clear any existing success message when user starts typing
    if (messageType === 'success') {
      setMessage('');
      setMessageType('');
    }
    
    // Handle contact number formatting
    if (name === 'contact_number') {
      // Remove any non-digit characters and limit to 10 digits
      const cleanValue = value.replace(/\D/g, '').slice(0, 10);
      setUserProfile(prev => ({
        ...prev,
        [name]: cleanValue
      }));
      
      // Clear field error when user starts typing
      if (fieldErrors[name]) {
        setFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    } else {
      setUserProfile(prev => ({
        ...prev,
        [name]: value
      }));
      
      // Clear field error when user starts typing
      if (fieldErrors[name]) {
        setFieldErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      setMessage('Please correct the errors below and try again.');
      setMessageType('error');
      return;
    }
    
    setUpdating(true);
    setMessage('');
    setFieldErrors({});

    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        setMessage('Session expired. Please log in again.');
        setMessageType('error');
        setUpdating(false);
        return;
      }

      // Debug payload
      const payload = {
        user_id: parseInt(userId),
        ...userProfile
      };
      console.log('=== UPDATE PAYLOAD ===');
      console.log('Payload being sent:', payload);
      console.log('userId from localStorage:', userId);
      console.log('Parsed userId:', parseInt(userId));
      console.log('====================');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch('http://localhost/Medigo/backend/api/editProfile.php', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      clearTimeout(timeoutId);
      console.log('Update response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Update error response:', errorText);
        
        // Try to parse error response as JSON
        try {
          const errorData = JSON.parse(errorText);
          if (errorData.message) {
            // Handle specific validation errors
            if (errorData.message.includes('Contact number must be exactly 10 digits')) {
              setFieldErrors({ contact_number: 'Please enter a valid 10-digit contact number' });
              setMessage('Please enter a valid 10-digit contact number without spaces or special characters.');
            } else if (errorData.message.includes('username') || errorData.message.includes('Username')) {
              setFieldErrors({ username: errorData.message });
              setMessage('Please check your username and try again.');
            } else if (errorData.message.includes('email') || errorData.message.includes('Email')) {
              setFieldErrors({ email: errorData.message });
              setMessage('Please check your email address and try again.');
            } else {
              setMessage(errorData.message);
            }
          } else {
            throw new Error(`Server error (${response.status})`);
          }
        } catch (parseError) {
          throw new Error(`Server error (${response.status}): Unable to process request`);
        }
        setMessageType('error');
        setUpdating(false);
        return;
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.log('Non-JSON update response:', responseText);
        throw new Error('Server returned an invalid response. Please try again.');
      }
      
      const data = await response.json();
      console.log('Update response data:', data);

      if (data.success) {
        setMessage('Your profile has been updated successfully!');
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
        
        // Wait for 2.5 seconds before refreshing the data
        setTimeout(() => {
          fetchUserProfile();
          setMessage('');
          setMessageType('');
        }, 2500);
        
        console.log('Profile updated and event dispatched');
        
      } else {
        setMessage(data.message || 'Unable to update your profile. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      
      // More specific and professional error messages
      if (error.name === 'AbortError') {
        setMessage('Request timed out. Please check your internet connection and try again.');
      } else if (error.message.includes('Failed to fetch')) {
        setMessage('Unable to connect to the server. Please check your internet connection.');
      } else {
        setMessage('An unexpected error occurred while updating your profile. Please try again.');
      }
      setMessageType('error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-profile-container">
        <div className="loading">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div>
      <br/>
      <div className="edit-profile-container">
        <div className="edit-profile-card" style={{ borderTopColor: config.color }}>
          <div className="profile-header" style={{ background: `linear-gradient(135deg, ${config.color} 0%, ${config.color}cc 100%)` }}>
            <div className="profile-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="white"/>
              </svg>
            </div>
            <h2>{config.title}</h2>
            <p>{config.description}</p>
          </div>
          
          {message && (
            <div className={`message ${messageType}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="edit-profile-form">
            <div className="form-group">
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
                className={fieldErrors.username ? 'error' : ''}
              />
              {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
            </div>

            <div className="form-group">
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
                className={fieldErrors.email ? 'error' : ''}
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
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
                placeholder="Enter 10-digit contact number"
                maxLength="10"
                pattern="[0-9]{10}"
                className={fieldErrors.contact_number ? 'error' : ''}
              />
              {fieldErrors.contact_number && <span className="field-error">{fieldErrors.contact_number}</span>}
              <small className="field-hint">Enter exactly 10 digits (e.g., 0123456789 or 9876543210)</small>
            </div>

            <div className="form-group">
              <label htmlFor="address">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
                </svg>
                {config.addressLabel}
              </label>
              <textarea
                id="address"
                name="address"
                value={userProfile.address}
                onChange={handleInputChange}
                placeholder={`Enter your ${config.addressLabel.toLowerCase()}`}
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-update"
                style={{ 
                  background: `linear-gradient(135deg, ${config.color} 0%, ${config.color}cc 100%)`,
                  boxShadow: `0 6px 20px ${config.color}4d`
                }}
                disabled={updating}
              >
                {updating ? (
                  <>
                    <svg className="loading-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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