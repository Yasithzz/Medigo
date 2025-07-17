import React from "react";
import "./Footer.css";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2>Medigo</h2>
          <p>Wholesale Pharmaceutical Supply Management System</p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/aboutus">Aboutus</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h4>Contact Us</h4>
          <p>Email: support@medigo.lk</p>
          <p>Phone: +94 75 218 9332</p>
          <p>Uva Wellassa University, Badulla, Sri Lanka</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Medigo. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
