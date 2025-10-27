import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './CustomerNavbar.css';

export default function CustomerNavbar() {
  const [user, setUser] = useState({
    name: localStorage.getItem('userName') || '',
    role: localStorage.getItem('userRole') || '',
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeButton, setActiveButton] = useState('home');
  const [isScrolling, setIsScrolling] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const name = localStorage.getItem('userName') || '';
    const role = localStorage.getItem('userRole') || '';
    setUser({ name, role });
  }, []);

  // Set default active button based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path === '/customer-dashboard') {
      setActiveButton('home');
    } else if (path.includes('/products')) {
      setActiveButton('products');
    } else if (path.includes('/cart')) {
      setActiveButton('cart');
    } else if (path.includes('/orders')) {
      setActiveButton('orders');
    } else {
      setActiveButton('home');
    }
  }, [location.pathname]);

  // Handle scroll detection for contact section
  useEffect(() => {
    if (location.pathname === '/customer-dashboard') {
      const handleScroll = () => {
        if (isScrolling) return;
        
        const contactSection = document.getElementById('contact-section');
        if (contactSection) {
          const rect = contactSection.getBoundingClientRect();
          const isInView = rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2;
          
          if (isInView) {
            setActiveButton('contact');
          } else if (window.scrollY < 100) {
            setActiveButton('home');
          }
        }
      };

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [location.pathname, isScrolling]);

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

  const fetchNotifications = () => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetch(`http://localhost/medigo/backend/api/getNotifications.php?user_id=${userId}`)
        .then(res => res.json())
        .then(data => {
          if (data.status === 'success') {
            setNotificationCount(data.unreadCount);
          }
        });
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Subscribe to notification updates
  useEffect(() => {
    window.addEventListener('notificationsUpdate', fetchNotifications);
    return () => window.removeEventListener('notificationsUpdate', fetchNotifications);
  }, []);

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.clear();
    navigate('/login');
  };

  const handleEditProfile = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/customer-dashboard/editprofile');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/customer-dashboard/reset-password');
  };

  const handleNotifications = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/customer-dashboard/notifications');
  };

  const handleMyOrders = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate('/customer-dashboard/orders');
  };

  // Navbar button handlers with active state management
  const handleHome = (e) => {
    e.preventDefault();
    setActiveButton('home');
    setIsScrolling(true);
    
    if (location.pathname === '/customer-dashboard') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setIsScrolling(false), 1000);
    } else {
      navigate('/customer-dashboard');
    }
  };

  const handleProducts = (e) => {
    e.preventDefault();
    setActiveButton('products');
    navigate('/customer-dashboard/products');
  };

  const handleCart = (e) => {
    e.preventDefault();
    setActiveButton('cart');
    navigate('/customer-dashboard/cart');
  };

  const handleContactUs = (e) => {
    e.preventDefault();
    setActiveButton('contact');
    setIsScrolling(true);
    
    if (location.pathname === '/customer-dashboard') {
      const contactSection = document.getElementById('contact-section');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => setIsScrolling(false), 1000);
      }
    } else {
      navigate('/customer-dashboard');
      setTimeout(() => {
        const contactSection = document.getElementById('contact-section');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => setIsScrolling(false), 1000);
        }
      }, 500);
    }
  };

  return (
    <nav className="customer-navbar">
      <div className="customer-navbar-brand">
        Medigo <span className="customer-navbar-badge">Customer</span>
      </div>
      
      <div className="customer-navbar-nav">
        <button 
          className={`customer-navbar-btn ${activeButton === 'home' ? 'active' : ''}`} 
          onClick={handleHome}
        >
          Home
        </button>
        <button 
          className={`customer-navbar-btn ${activeButton === 'products' ? 'active' : ''}`} 
          onClick={handleProducts}
        >
          Products
        </button>
        <button 
          className={`customer-navbar-btn ${activeButton === 'cart' ? 'active' : ''}`} 
          onClick={handleCart}
        >
          Cart
        </button>
        <button 
          className={`customer-navbar-btn ${activeButton === 'orders' ? 'active' : ''}`} 
          onClick={handleMyOrders}
        >
          My Orders
        </button>
        <button 
          className={`customer-navbar-btn ${activeButton === 'contact' ? 'active' : ''}`} 
          onClick={handleContactUs}
        >
          Contact Us
        </button>
      </div>

      <div className="customer-navbar-profile" ref={menuRef}>
        <button
          className="customer-navbar-profile-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="true"
          aria-expanded={menuOpen}
        >
          <span className="customer-navbar-profile-icon" aria-label="profile" role="img">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="#0d3d43"/>
              <circle cx="16" cy="13" r="6" fill="white"/>
              <ellipse cx="16" cy="24" rx="9" ry="5" fill="white"/>
            </svg>
          </span>
          <div className="customer-navbar-profile-info">
            <span className="customer-navbar-profile-name">{user.name}</span>
            <span className="customer-navbar-profile-role">Customer</span>
          </div>
          <span className="customer-navbar-bell-icon" style={{position:'relative',marginLeft:'16px'}}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill={notificationCount > 0 ? "red" : "currentColor"}/>
            </svg>
            {notificationCount > 0 && (
              <span style={{position:'absolute',top:'-4px',right:'-4px',background:'red',color:'white',borderRadius:'50%',padding:'2px 6px',fontSize:'12px'}}>{notificationCount}</span>
            )}
          </span>
        </button>
        {menuOpen && (
          <div className="customer-navbar-profile-menu">
            <a href="#notifications" onClick={handleNotifications}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="currentColor"/>
              </svg>
              <span>Notifications</span>
            </a>
            <a href="#orders" onClick={handleMyOrders}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="currentColor"/>
              </svg>
              <span>My Orders</span>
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