import React from 'react';
import './Navbar.css';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-logo">MEDIgo</div>
      <ul className="navbar-links">
        <li><NavLink to="/" className={({ isActive }) => isActive ? 'active-link' : ''}>Home</NavLink></li>
        <li><NavLink to="/Services" className={({ isActive }) => isActive ? 'active-link' : ''}>Services</NavLink></li>
        <li><NavLink to="/Aboutus" className={({ isActive }) => isActive ? 'active-link' : ''}>About Us</NavLink></li>
        <li><NavLink to="/Contact" className={({ isActive }) => isActive ? 'active-link' : ''}>Contact</NavLink></li>
                <li><NavLink to="/AdminDashboard" className={({ isActive }) => isActive ? 'active-link' : ''}>Admin Dashboard</NavLink></li>

        <li><NavLink to="/Login" className={({ isActive }) => isActive ? 'navbar-login-btn active-link' : 'navbar-login-btn'}>
          <span className="login-icon" aria-label="Login" title="Login">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="8" r="4" stroke="#fff" strokeWidth="2" fill="#1976d2" />
              <path d="M4 20c0-3.313 3.134-6 7-6s7 2.687 7 6" stroke="#fff" strokeWidth="2" fill="none" />
            </svg>
          </span>
        </NavLink></li>
        

      </ul>
    </nav>
  );
};

export default Navbar;
