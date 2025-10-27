import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './OrdermanagerNavbar.css';

export default function OrdermanagerNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Function to determine active button based on current route
  const getActiveButtonFromRoute = (pathname) => {
    if (pathname === '/order-dashboard' || pathname === '/order-dashboard/') {
      return 'home';
    } else if (pathname.includes('/order-dashboard/orders')) {
      return 'orders';
    } else if (pathname.includes('/order-dashboard/notifications')) {
      return 'notifications';
    } else if (pathname.includes('/order-dashboard/inventory')) {
      return 'inventory';
    } else if (pathname.includes('/order-dashboard/reports')) {
      return 'reports';
    } else {
      return 'home'; // default fallback
    }
  };

  // Read user info directly from localStorage
  const [user, setUser] = useState({
    name: localStorage.getItem('userName') || '',
    role: localStorage.getItem('userRole') || '',
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  // Initialize activeButton with the correct route from the start
  const [activeButton, setActiveButton] = useState(() => getActiveButtonFromRoute(location.pathname));
  const menuRef = useRef(null);

  // No need to fetch from backend, just use localStorage
  useEffect(() => {
    const name = localStorage.getItem('userName') || '';
    const role = localStorage.getItem('userRole') || '';
    setUser({ name, role });
    
    // Fetch initial notification count
    fetchNotificationCount();
  }, []);

  // Set active button based on current route
  useEffect(() => {
    const currentActiveButton = getActiveButtonFromRoute(location.pathname);
    setActiveButton(currentActiveButton);
  }, [location.pathname]);

  // Listen for notification updates
  useEffect(() => {
    const handleNotificationUpdate = () => {
      fetchNotificationCount();
    };

    window.addEventListener('notificationsUpdate', handleNotificationUpdate);
    return () => {
      window.removeEventListener('notificationsUpdate', handleNotificationUpdate);
    };
  }, []);

  // Fetch unread notification count
  const fetchNotificationCount = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
      const response = await fetch(`http://localhost/medigo/backend/api/getNotifications.php?user_id=${userId}`);
      const data = await response.json();
      
      if (data.status === 'success' && data.notifications) {
        const unreadNotifications = data.notifications.filter(notification => notification.is_read === 0);
        setUnreadCount(unreadNotifications.length);
      }
    } catch (error) {
      console.error('Error fetching notification count:', error);
    }
  };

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

  const handleLogout = (e) => {
    e.preventDefault();
    // Clear all user session data from localStorage
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('login_token');
    // Clear any other user-related data
    localStorage.clear();
    // Navigate to home page
    navigate('/login');
  };

  const handleEditProfile = (e) => {
    e.preventDefault();
    setMenuOpen(false); // Close the menu
    navigate('/order-dashboard/editprofile'); // Navigate to order manager edit profile page
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setMenuOpen(false); // Close the menu
    navigate('/order-dashboard/reset-password'); // Navigate to order manager password change
  };

  

  const handleOrders = (e) => {
    e.preventDefault();
    setMenuOpen(false); // Close the menu
    setActiveButton('orders'); // Set active state
    navigate('/order-dashboard/orders'); // Navigate to order management
  };

  const handleNotifications = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    setActiveButton('notifications'); // Set active state
    navigate('/order-dashboard/notifications');
  };

  const handleHome = (e) => {
    e.preventDefault();
    setActiveButton('home');
    navigate('/order-dashboard');
  };

  return (
    <nav className="ordermanager-navbar">
      <div className="ordermanager-navbar-brand">
        Medigo <span className="ordermanager-navbar-badge">Order Manager</span>
      </div>
      <div className="ordermanager-navbar-buttons">
        <button 
          className={`ordermanager-navbar-btn ${activeButton === 'home' ? 'active' : ''}`} 
          onClick={handleHome}
        >
          <span>Home</span>
        </button>
        <button 
          className={`ordermanager-navbar-btn ${activeButton === 'orders' ? 'active' : ''}`} 
          onClick={handleOrders}
        >
          <span>Orders</span>
        </button>
      </div>
      <div className="ordermanager-navbar-profile" ref={menuRef}>
        <button
          className="ordermanager-navbar-profile-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="true"
          aria-expanded={menuOpen}
        >
          <span className="ordermanager-navbar-profile-icon" aria-label="profile" role="img">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="#e8f5e8"/>
              <circle cx="16" cy="13" r="6" fill="#220c71ff"/>
              <ellipse cx="16" cy="24" rx="9" ry="5" fill="#220c71ff"/>
            </svg>
          </span>
          <div className="ordermanager-navbar-profile-info">
            <span className="ordermanager-navbar-profile-name">{user.name}</span>
            <span className="ordermanager-navbar-profile-role">{user.role}</span>
          </div>
          <span className="ordermanager-navbar-bell-icon" style={{position:'relative',marginLeft:'16px'}} onClick={(e) => {
            e.stopPropagation();
            handleNotifications(e);
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill={unreadCount > 0 ? "#dc3545" : "currentColor"}/>
            </svg>
            {unreadCount > 0 && (
              <span style={{position:'absolute',top:'-4px',right:'-4px',background:'#dc3545',color:'white',borderRadius:'50%',padding:'2px 6px',fontSize:'12px'}}>{unreadCount}</span>
            )}
          </span>
        </button>
        {menuOpen && (
          <div className="ordermanager-navbar-profile-menu">
            <a href="#notifications" onClick={handleNotifications}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="currentColor"/>
              </svg>
              <span>Notifications</span>
            </a>
           
            <a href="#orders" onClick={handleOrders}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="currentColor"/>
              </svg>
              <span>Orders</span>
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
    </nav>
  );
}