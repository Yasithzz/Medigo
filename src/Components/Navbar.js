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
        <li><NavLink to="/Login" className={({ isActive }) => isActive ? 'login-btn active-link' : 'login-btn'}>Login</NavLink></li>
        <li><NavLink to="/AdminDashboard" className={({ isActive }) => isActive ? 'active-link' : ''}>AdminDashboard</NavLink></li>

      </ul>
    </nav>
  );
};

export default Navbar;
