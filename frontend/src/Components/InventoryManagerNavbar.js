import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './InventoryManagerNavbar.css';

export default function InventoryManagerNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Update the getActiveButtonFromRoute function in InventoryManagerNavbar.js
const getActiveButtonFromRoute = (pathname) => {
  if (pathname === '/inventory-dashboard' || pathname === '/inventory-dashboard/') {
    return 'home';
  } else if (pathname.includes('/inventory-dashboard/products')) {
    return 'products';
  } else if (pathname.includes('/inventory-dashboard/stock')) {
    return 'stock';
  } else if (pathname.includes('/inventory-dashboard/alerts')) {
    return 'alerts';
  } else if (pathname.includes('/inventory-dashboard/reports')) {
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
  // Initialize activeButton with the correct route from the start
  const [activeButton, setActiveButton] = useState(() => getActiveButtonFromRoute(location.pathname));
  const menuRef = useRef(null);

  // Update active button when route changes
  useEffect(() => {
    const currentActiveButton = getActiveButtonFromRoute(location.pathname);
    setActiveButton(currentActiveButton);
  }, [location.pathname]);

  // No need to fetch from backend, just use localStorage
  useEffect(() => {
    const name = localStorage.getItem('userName') || '';
    const role = localStorage.getItem('userRole') || '';
    setUser({ name, role });
  }, []);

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
    navigate('/inventory-dashboard/editprofile'); // Navigate to inventory manager edit profile page
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setMenuOpen(false); // Close the menu
    navigate('/inventory-dashboard/reset-password'); // Navigate to inventory manager password change
  };

  // Navigation button handlers - FIXED TO CLOSE MENU
  const handleHome = (e) => {
    e.preventDefault();
    setActiveButton('home');
    setMenuOpen(false); // Close the menu
    navigate('/inventory-dashboard');
  };

  const handleProducts = (e) => {
    e.preventDefault();
    setActiveButton('products');
    setMenuOpen(false); // Close the menu
    navigate('/inventory-dashboard/products');
  };

// Update the handleStock function in InventoryManagerNavbar.js - FIXED TO CLOSE MENU
const handleStock = (e) => {
  e.preventDefault();
  setActiveButton('stock');
  setMenuOpen(false); // Close the menu
  navigate('/inventory-dashboard/stock'); // This will go to ManageProduct
};

  const handleReports = (e) => {
    e.preventDefault();
    setActiveButton('reports');
    setMenuOpen(false); // Close the menu
    navigate('/inventory-dashboard/reports');
  };

  const handleAlerts = (e) => {
    e.preventDefault();
    setActiveButton('alerts');
    setMenuOpen(false); // Close the menu
    navigate('/inventory-dashboard/alerts');
  };

  return (
    <nav className="inventorymanager-navbar">
      <div className="inventorymanager-navbar-brand">
        Medigo <span className="inventorymanager-navbar-badge">Inventory Manager</span>
      </div>
      
      <div className="inventorymanager-navbar-buttons">
        <button 
          className={`inventorymanager-navbar-btn ${activeButton === 'home' ? 'active' : ''}`} 
          onClick={handleHome}
        >
          <span>Home</span>
        </button>
        <button 
          className={`inventorymanager-navbar-btn ${activeButton === 'products' ? 'active' : ''}`} 
          onClick={handleProducts}
        >
          <span>Products</span>
        </button>
        <button 
          className={`inventorymanager-navbar-btn ${activeButton === 'stock' ? 'active' : ''}`} 
          onClick={handleStock}
        >
          <span>Stock</span>
        </button>
        <button 
          className={`inventorymanager-navbar-btn ${activeButton === 'alerts' ? 'active' : ''}`} 
          onClick={handleAlerts}
        >
          <span>Alerts</span>
        </button>
        <button 
          className={`inventorymanager-navbar-btn ${activeButton === 'reports' ? 'active' : ''}`} 
          onClick={handleReports}
        >
          <span>Reports</span>
        </button>
      </div>

      <div className="inventorymanager-navbar-profile" ref={menuRef}>
        <button
          className="inventorymanager-navbar-profile-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="true"
          aria-expanded={menuOpen}
        >
          <span className="inventorymanager-navbar-profile-icon" aria-label="profile" role="img">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="#f3e5f5"/>
              <circle cx="16" cy="13" r="6" fill="#9b59b6"/>
              <ellipse cx="16" cy="24" rx="9" ry="5" fill="#9b59b6"/>
            </svg>
          </span>
          <div className="inventorymanager-navbar-profile-info">
            <span className="inventorymanager-navbar-profile-name">{user.name}</span>
            <span className="inventorymanager-navbar-profile-role">{user.role}</span>
          </div>
        </button>
        {menuOpen && (
          <div className="inventorymanager-navbar-profile-menu">
            <a href="#home" onClick={handleHome}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="currentColor"/>
              </svg>
              <span>Dashboard</span>
            </a>
            <a href="#inventory" onClick={handleStock}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zM19 20H5V9h14v11zM20 7H4V4h16v3z" fill="currentColor"/>
              </svg>
              <span>Stock Management</span>
            </a>
            <a href="#manage-products" onClick={handleProducts}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
              </svg>
              <span>Product Management</span>
            </a>
            <a href="#alerts" onClick={handleAlerts}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="currentColor"/>
              </svg>
              <span>Stock Alerts</span>
            </a>
            <a href="#reports" onClick={handleReports}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" fill="currentColor"/>
              </svg>
              <span>Reports</span>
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