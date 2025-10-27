import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './DeliveryManagerNavbar.css';

export default function DeliveryManagerNavbar() {
  const [user, setUser] = useState({
    name: localStorage.getItem('userName') || '',
    role: localStorage.getItem('userRole') || '',
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Function to update user data from localStorage
  const updateUserData = () => {
    const name = localStorage.getItem('userName') || '';
    const role = localStorage.getItem('userRole') || '';
    setUser({ name, role });
  };

  // Function to fetch notification count
  const fetchNotificationCount = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
      const response = await fetch(`http://localhost/medigo/backend/api/getNotifications.php?user_id=${userId}`);
      const data = await response.json();
      
      if (data.status === 'success' && data.notifications) {
        // Count unread notifications
        const unreadCount = data.notifications.filter(notification => notification.is_read === 0).length;
        setNotificationCount(unreadCount);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    // Initial load
    updateUserData();
    fetchNotificationCount();

    // Create a custom event listener for profile updates
    const handleProfileUpdate = () => {
      updateUserData();
    };

    // Create a custom event listener for notification updates
    const handleNotificationUpdate = () => {
      fetchNotificationCount();
    };

    // Listen for custom events
    window.addEventListener('profileUpdated', handleProfileUpdate);
    window.addEventListener('notificationsUpdate', handleNotificationUpdate);
    
    // Cleanup listeners
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      window.removeEventListener('notificationsUpdate', handleNotificationUpdate);
    };
  }, []);

  // Also check for localStorage changes and refresh notifications periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const currentName = localStorage.getItem('userName') || '';
      const currentRole = localStorage.getItem('userRole') || '';
      
      if (currentName !== user.name || currentRole !== user.role) {
        setUser({ name: currentName, role: currentRole });
      }
      
      // Refresh notification count every 30 seconds
      fetchNotificationCount();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [user.name, user.role]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  // Navigation handlers
  const handleHomeClick = () => {
    navigate('/delivery-dashboard/');
  };

  const handleDeliveredClick = () => {
    navigate('/delivery-dashboard/delivered-orders');
  };

  const handleLogout = (e) => {
    e.preventDefault();
    // Clear all user session data from localStorage
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('login_token');
    // Clear any other user-related data
    localStorage.clear();
    // Navigate to login page
    navigate('/login');
  };

  const handleEditProfile = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    // Updated path to match the actual route structure
    navigate('/delivery-dashboard/editprofile');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/delivery-dashboard/reset-password');
  };

  const handleNotifications = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/delivery-dashboard/notifications');
  };

  // Helper function to check if path is active
  const isActiveRoute = (path) => {
    const currentPath = location.pathname;
    
    // For home page - check if we're at the exact root or base delivery dashboard
    if (path === '/delivery-dashboard/') {
      return currentPath === '/delivery-dashboard/' || 
             currentPath === '/delivery-dashboard' ||
             (currentPath.startsWith('/delivery-dashboard') && 
              !currentPath.includes('/delivered-orders') &&
              !currentPath.includes('/editprofile') &&
              !currentPath.includes('/reset-password') &&
              !currentPath.includes('/notifications'));
    }
    
    // For delivered orders page
    if (path === '/delivery-dashboard/delivered-orders') {
      return currentPath.includes('/delivered-orders');
    }
    
    return false;
  };

  return (
    <nav className="delivery-manager-navbar">
      <div className="delivery-manager-navbar-brand">
        Medigo <span className="delivery-manager-navbar-badge">Delivery</span>
      </div>

      {/* Navigation Buttons */}
      <div className="delivery-manager-navbar-nav">
        <button
          className={`delivery-manager-navbar-btn ${isActiveRoute('/delivery-dashboard/') ? 'active' : ''}`}
          onClick={handleHomeClick}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="currentColor"/>
          </svg>
          Home
        </button>
        <button
          className={`delivery-manager-navbar-btn ${isActiveRoute('/delivery-dashboard/delivered-orders') ? 'active' : ''}`}
          onClick={handleDeliveredClick}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" fill="currentColor"/>
          </svg>
          Delivered
        </button>
      </div>

      {/* Right section with notifications and profile */}
      <div className="delivery-manager-navbar-right">
        {/* Notification Bell Icon */}
        

        <div className="delivery-manager-navbar-profile" ref={menuRef}>
          <button
            className="delivery-manager-navbar-profile-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="true"
            aria-expanded={menuOpen}
          >
            <span className="delivery-manager-navbar-profile-icon" aria-label="profile" role="img">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="16" fill="#ff6b35"/>
                <circle cx="16" cy="13" r="6" fill="#1a2332"/>
                <ellipse cx="16" cy="24" rx="9" ry="5" fill="#1a2332"/>
              </svg>
            </span>
            <div className="delivery-manager-navbar-profile-info">
              <span className="delivery-manager-navbar-profile-name">{user.name}</span>
              <span className="delivery-manager-navbar-profile-role">Delivery Manager</span>
            </div>
            <button
          className="delivery-manager-navbar-notification-btn"
          onClick={handleNotifications}
          aria-label="Notifications"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="currentColor"/>
          </svg>
          {notificationCount > 0 && (
            <span className="delivery-manager-navbar-notification-count">
              {notificationCount > 99 ? '99+' : notificationCount}
            </span>
          )}
        </button>
          </button>
          {menuOpen && (
            <div className="delivery-manager-navbar-profile-menu">
              <a href="#notifications" onClick={handleNotifications}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="currentColor"/>
                </svg>
                <span>Notifications</span>
                {notificationCount > 0 && (
                  <span className="delivery-manager-navbar-menu-notification-badge">
                    {notificationCount}
                  </span>
                )}
              </a>
              <a href="#editprofile" onClick={handleEditProfile}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                </svg>
                <span>Edit Profile</span>
              </a>
              <a href="#passwordchange" onClick={handleChangePassword}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="currentColor"/>
                </svg>
                <span>Change Password</span>
              </a>
              <a href="#logout" onClick={handleLogout}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" fill="currentColor"/>
                </svg>
                <span>Logout</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}