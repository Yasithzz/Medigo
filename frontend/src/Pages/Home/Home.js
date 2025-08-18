import React, { useState, useEffect } from 'react';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Home.css';
import { Link } from 'react-router-dom';

export default function Home() {
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'services', 'about', 'contact'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;
          
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="medigo-home">
      <Navbar activeSection={activeSection} />

      {/* Hero Section with corrected background image */}
      <section 
        id="home" 
        className="medigo-hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.3)), url('/images/img1.jpg')`
        }}
      >
        <div className="medigo-hero-content">
          <div className="medigo-hero-text">
            <h1 className="medigo-hero-title">
              Empowering <span className="brand-accent">Healthcare</span> Distribution
            </h1>
            <p className="medigo-hero-subtitle">
              Trusted pharmaceutical partner for hospitals, clinics, and pharmacies.
            </p>
            <p className="medigo-hero-tagline">
              Quality. Reliability. Innovation.
            </p>
            <div className="medigo-hero-buttons">
              <Link to="/Productview" className="medigo-btn primary">
                <span>Explore Products</span>
                <div className="btn-shine"></div>
              </Link>
              <a href="#services" className="medigo-btn secondary">
                <span>Our Services</span>
                <div className="btn-shine"></div>
              </a>
              <a href="#contact" className="medigo-btn secondary">
                <span>Contact Us</span>
                <div className="btn-shine"></div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="medigo-services-section">
        <div className="medigo-container">
          <div className="medigo-section-header">
            <h2 className="section-title">Our Services</h2>
            <p className="section-subtitle">Comprehensive pharmaceutical solutions for healthcare providers</p>
          </div>
          <div className="medigo-services-grid">
            <div className="medigo-service-card">
              <div className="service-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19Z" fill="currentColor"/>
                  <path d="M17 8.5H7V10.5H17V8.5Z" fill="currentColor"/>
                  <path d="M15 12.5H7V14.5H15V12.5Z" fill="currentColor"/>
                  <path d="M13 16.5H7V18.5H13V16.5Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Inventory Management</h3>
              <p>Real-time inventory tracking, automated reordering, and stock optimization to ensure you never run out of essential medications.</p>
              <ul>
                <li>Automated stock alerts</li>
                <li>Expiry date tracking</li>
                <li>Demand forecasting</li>
              </ul>
            </div>
            <div className="medigo-service-card">
              <div className="service-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.09 8.26L22 9L17 14L18.18 23L12 19.77L5.82 23L7 14L2 9L10.91 8.26L12 2Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Quality Assurance</h3>
              <p>Rigorous quality control processes and compliance with international pharmaceutical standards to ensure product safety.</p>
              <ul>
                <li>FDA approved suppliers</li>
                <li>Temperature controlled storage</li>
                <li>Batch tracking system</li>
              </ul>
            </div>
            <div className="medigo-service-card">
              <div className="service-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12S7.59 4 12 4S20 7.59 20 12S16.41 20 12 20Z" fill="currentColor"/>
                  <path d="M12 6V14L16.25 16.15L17 14.92L13.5 13.25V6H12Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Fast Delivery</h3>
              <p>Express delivery services with real-time tracking and temperature-controlled transport for sensitive medications.</p>
              <ul>
                <li>Same-day delivery available</li>
                <li>Cold chain logistics</li>
                <li>GPS tracking</li>
              </ul>
            </div>
            <div className="medigo-service-card">
              <div className="service-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1L13.5 2.5L16.17 5.17C15.24 5.06 14.24 5 13.17 5H10.83C9.76 5 8.76 5.06 7.83 5.17L10.5 2.5L9 1L3 7V9H21Z" fill="currentColor"/>
                  <path d="M12 8C16.42 8 20 11.58 20 16C20 20.42 16.42 24 12 24C7.58 24 4 20.42 4 16C4 11.58 7.58 8 12 8Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>24/7 Support</h3>
              <p>Round-the-clock customer support from healthcare professionals to assist with orders, queries, and emergency requests.</p>
              <ul>
                <li>Expert pharmacist consultation</li>
                <li>Emergency order processing</li>
                <li>Technical support</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="medigo-about-section">
        <div className="medigo-container">
          <div className="medigo-about-content">
            <div className="about-text">
              <h2 className="section-title">About MEDIgo</h2>
              <p className="about-description">
                MEDIgo is a leading pharmaceutical distribution platform that revolutionizes how healthcare providers manage their medication supply chains. With cutting-edge technology and unwavering commitment to quality, we ensure that life-saving medications reach patients when they need them most.
              </p>
              <div className="about-features">
                <div className="about-feature">
                  <div className="feature-number">10+</div>
                  <div className="feature-text">
                    <h4>Years of Experience</h4>
                    <p>Serving healthcare providers nationwide</p>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="feature-number">500+</div>
                  <div className="feature-text">
                    <h4>Healthcare Partners</h4>
                    <p>Hospitals, clinics, and pharmacies</p>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="feature-number">99.9%</div>
                  <div className="feature-text">
                    <h4>Delivery Success Rate</h4>
                    <p>Reliable and timely deliveries</p>
                  </div>
                </div>
              </div>
              <div className="about-values">
                <h3>Our Core Values</h3>
                <ul>
                  <li><strong>Quality:</strong> Licensed wholesale drug distribution with rigorous quality control</li>
                  <li><strong>Reliability:</strong> Advanced analytics and reporting for better decision making</li>
                  <li><strong>Innovation:</strong> Seamless integration with your existing systems</li>
                  <li><strong>Trust:</strong> Trusted by leading healthcare providers across the nation</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="medigo-contact-section">
        <div className="medigo-container">
          <div className="medigo-section-header">
            <h2 className="section-title">Contact Us</h2>
            <p className="section-subtitle">Get in touch with our team for any inquiries or support</p>
          </div>
          <div className="contact-content">
            <div className="contact-info">
              <div className="contact-item">
                <div className="contact-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="contact-details">
                  <h4>Address</h4>
                  <p>123 Healthcare Avenue<br/>Medical District, MD 12345</p>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6.62 10.79C8.06 13.62 10.38 15.94 13.21 17.38L15.41 15.18C15.69 14.9 16.08 14.82 16.43 14.93C17.55 15.3 18.75 15.5 20 15.5C20.55 15.5 21 15.95 21 16.5V20C21 20.55 20.55 21 20 21C10.61 21 3 13.39 3 4C3 3.45 3.45 3 4 3H7.5C8.05 3 8.5 3.45 8.5 4C8.5 5.25 8.7 6.45 9.07 7.57C9.18 7.92 9.1 8.31 8.82 8.59L6.62 10.79Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="contact-details">
                  <h4>Phone</h4>
                  <p>+1 (555) 123-4567<br/>24/7 Emergency Line</p>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4ZM20 8L12 13L4 8V6L12 11L20 6V8Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="contact-details">
                  <h4>Email</h4>
                  <p>info@medigo.com<br/>support@medigo.com</p>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12S7.59 4 12 4S20 7.59 20 12S16.41 20 12 20ZM12.5 7H11V13L16.25 16.15L17 14.92L12.5 12.25V7Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="contact-details">
                  <h4>Business Hours</h4>
                  <p>Mon-Fri: 8:00 AM - 8:00 PM<br/>Sat-Sun: 9:00 AM - 5:00 PM</p>
                </div>
              </div>
            </div>
            <div className="contact-form">
              <form className="medigo-contact-form">
                <div className="form-group">
                  <input type="text" placeholder="Your Name" required />
                </div>
                <div className="form-group">
                  <input type="email" placeholder="Your Email" required />
                </div>
                <div className="form-group">
                  <input type="tel" placeholder="Phone Number" />
                </div>
                <div className="form-group">
                  <select required>
                    <option value="">Select Service</option>
                    <option value="inventory">Inventory Management</option>
                    <option value="delivery">Delivery Services</option>
                    <option value="support">Technical Support</option>
                    <option value="partnership">Partnership Inquiry</option>
                  </select>
                </div>
                <div className="form-group">
                  <textarea placeholder="Your Message" rows="5" required></textarea>
                </div>
                <button type="submit" className="medigo-btn primary">
                  <span>Send Message</span>
                  <div className="btn-shine"></div>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}