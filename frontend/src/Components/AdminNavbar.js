import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminNavbar.css';

export default function AdminNavbar() {
  // Read user info directly from localStorage
  const [user, setUser] = useState({
    name: localStorage.getItem('userName') || '',
    role: localStorage.getItem('userRole') || '',
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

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
    navigate('/');
  };

  return (
    <nav className="admin-navbar">
      <div className="admin-navbar-brand">Medigo <span className="admin-navbar-badge">Admin</span></div>
      <div className="admin-navbar-profile" ref={menuRef}>
        <button
          className="admin-navbar-profile-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="true"
          aria-expanded={menuOpen}
        >
          <span className="admin-navbar-profile-icon" aria-label="profile" role="img">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="#e3f2fd"/>
              <circle cx="16" cy="13" r="6" fill="#1976d2"/>
              <ellipse cx="16" cy="24" rx="9" ry="5" fill="#1976d2"/>
            </svg>
          </span>
          <div className="admin-navbar-profile-info">
            <span className="admin-navbar-profile-name">{user.name}</span>
            <span className="admin-navbar-profile-role">{user.role}</span>
          </div>
        </button>
        {menuOpen && (
          <div className="admin-navbar-profile-menu">
            <a href="#settings">Settings</a>
            <a href="#privacy">Privacy</a>
            <a href="#logout" onClick={handleLogout}>Logout</a>
          </div>
        )}
      </div>
    </nav>
  );
}
