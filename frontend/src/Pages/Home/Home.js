import React, { useState, useEffect } from 'react';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Home.css';
import { Link } from 'react-router-dom';

const heroImages = [
  '/images/img1.jpg',
  '/images/img2.jpg',
  '/images/img3.jpg',
  '/images/img4.jpg'
];

export default function Home() {
  const [heroImg, setHeroImg] = useState(heroImages[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroImg(prev => {
        const idx = heroImages.indexOf(prev);
        return heroImages[(idx + 1) % heroImages.length];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="medigo-home">
      <Navbar />

      {/* Hero Section */}
      <section
        className="medigo-hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(25,118,210,0.4),rgba(0,0,0,0.3)), url('${heroImg}')`
        }}
      >
        <div className="medigo-hero-bottom-content">
          <h1 className="medigo-hero-title">
            Empowering <span className="brand-accent">Healthcare</span> Distribution
          </h1>
          <p className="medigo-hero-subtitle">
            Trusted pharmaceutical partner for hospitals, clinics, and pharmacies.<br />
            <span className="subtitle-highlight">Quality. Reliability. Innovation.</span>
          </p>
          <div className="medigo-hero-buttons">
            <Link to="/Productview" className="medigo-btn primary">Explore Products</Link>
            <Link to="/Services" className="medigo-btn secondary">Our Services</Link>
            <Link to="/Contact" className="medigo-btn secondary">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="medigo-features-section">
        <div className="medigo-container">
          <div className="medigo-section-header">
            <h2>Why Choose MEDIgo?</h2>
            <p>Modern, secure, and efficient pharmaceutical distribution for your business</p>
          </div>
          <div className="medigo-features-grid">
            <div className="medigo-feature-card">
              <div className="medigo-feature-icon">🚚</div>
              <h3>Fast & Reliable Delivery</h3>
              <p>Nationwide distribution with real-time tracking and guaranteed timelines.</p>
            </div>
            <div className="medigo-feature-card">
              <div className="medigo-feature-icon">🔒</div>
              <h3>Secure Transactions</h3>
              <p>End-to-end encrypted orders and transparent billing for peace of mind.</p>
            </div>
            <div className="medigo-feature-card">
              <div className="medigo-feature-icon">📦</div>
              <h3>Real-Time Inventory</h3>
              <p>Live stock updates and automated restocking to keep your shelves full.</p>
            </div>
            <div className="medigo-feature-card">
              <div className="medigo-feature-icon">💡</div>
              <h3>Expert Support</h3>
              <p>Dedicated healthcare professionals and 24/7 customer service.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="medigo-about-section">
        <div className="medigo-container">
          <div className="medigo-about-content">
            <h2>About MEDIgo</h2>
            <p>
              MEDIgo is a modern, web-based pharmaceutical management platform designed for hospitals, clinics, and pharmacies.
              We streamline your supply chain, ensure compliance, and deliver the highest quality products with unmatched efficiency.
            </p>
            <ul>
              <li>Licensed wholesale drug distribution</li>
              <li>Advanced analytics and reporting</li>
              <li>Seamless integration with your systems</li>
              <li>Trusted by leading healthcare providers</li>
            </ul>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}