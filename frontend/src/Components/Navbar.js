import React from 'react';
import './Navbar.css';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

const Navbar = ({ activeSection }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    // Check if we're on the home page
    if (location.pathname === '/') {
      // We're on home page, use smooth scroll
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    } else {
      // We're on a different page, navigate to home first then scroll
      navigate('/', { replace: true });
      // Use setTimeout to ensure navigation completes before scrolling
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);
    }
  };

  const handleNavigation = (sectionId) => {
    if (location.pathname === '/') {
      // On home page - just scroll
      scrollToSection(sectionId);
    } else {
      // On other pages - navigate to home with hash
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">MEDIgo</div>
      <ul className="navbar-links">
        <li>
          <a 
            href="#home" 
            className={activeSection === 'home' ? 'active-link' : ''}
            onClick={(e) => {
              e.preventDefault();
              handleNavigation('home');
            }}
          >
            Home
          </a>
        </li>
        <li>
          <a 
            href="#services" 
            className={activeSection === 'services' ? 'active-link' : ''}
            onClick={(e) => {
              e.preventDefault();
              handleNavigation('services');
            }}
          >
            Services
          </a>
        </li>
        <li>
          <a 
            href="#about" 
            className={activeSection === 'about' ? 'active-link' : ''}
            onClick={(e) => {
              e.preventDefault();
              handleNavigation('about');
            }}
          >
            About Us
          </a>
        </li>
        <li>
          <a 
            href="#contact" 
            className={activeSection === 'contact' ? 'active-link' : ''}
            onClick={(e) => {
              e.preventDefault();
              handleNavigation('contact');
            }}
          >
            Contact
          </a>
        </li>
        <li>
          <NavLink to="/Login" className={({ isActive }) => isActive ? 'navbar-login-btn active-link' : 'navbar-login-btn'}>
            <span className="login-icon" aria-label="Login" title="Login">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="8" r="4" stroke="#fff" strokeWidth="2" fill="#1976d2" />
                <path d="M4 20c0-3.313 3.134-6 7-6s7 2.687 7 6" stroke="#fff" strokeWidth="2" fill="none" />
              </svg>
            </span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;