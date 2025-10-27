import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CustomerNavbar from '../../Components/CustomerNavbar';
import './CustomerHome.css';

export default function CustomerHome() {
  const [activeSection, setActiveSection] = useState('home');
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    phone_number: '',
    service_type: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitType, setSubmitType] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'contact'];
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

  // Auto-hide submit messages after 5 seconds
  useEffect(() => {
    if (submitMessage) {
      const timer = setTimeout(() => {
        setSubmitMessage('');
        setSubmitType('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [submitMessage]);

  const userName = localStorage.getItem('userName') || 'Valued Customer';
  const userEmail = localStorage.getItem('userEmail') || '';

  // Initialize form with user data if available
  useEffect(() => {
    if (userName && userName !== 'Valued Customer') {
      setFormData(prev => ({
        ...prev,
        customer_name: userName,
        customer_email: userEmail
      }));
    }
  }, [userName, userEmail]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      const response = await fetch('http://localhost/medigo/backend/api/submitFeedback.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setSubmitMessage('Thank you for your feedback! We have received your message and will respond soon.');
        setSubmitType('success');
        
        // Reset form
        setFormData({
          customer_name: userName !== 'Valued Customer' ? userName : '',
          customer_email: userEmail || '',
          phone_number: '',
          service_type: '',
          message: ''
        });
      } else {
        throw new Error(result.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Feedback submission error:', error);
      setSubmitMessage('Error submitting feedback: ' + error.message);
      setSubmitType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="customer-home">
      <CustomerNavbar activeSection={activeSection} />

      {/* Hero Section */}
      <section 
        id="home-section" 
        className="customer-hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.3)), url('/images/img1.jpg')`
        }}
      >
        <div className="customer-hero-content">
          <div className="customer-hero-text">
            <h1 className="customer-hero-title">
              Welcome to Your Healthcare <span className="brand-accent">Dashboard</span>
            </h1>
            <p className="customer-hero-subtitle">
              Hello, <strong>{userName}</strong> - Your trusted healthcare partner for quality pharmaceutical products.
            </p>
            <p className="customer-hero-tagline">
              Convenient. Reliable. Accessible.
            </p>
            <div className="customer-hero-buttons">
              <Link to="/customer-dashboard/products" className="customer-btn primary">
                <span>Browse Products</span>
                <div className="btn-shine"></div>
              </Link>
              <Link to="/customer-dashboard/cart" className="customer-btn secondary">
                <span>View Cart</span>
                <div className="btn-shine"></div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="customer-quick-actions">
        <div className="customer-container">
          <div className="customer-section-header">
            <h2 className="section-title">Quick Actions</h2>
            <p className="section-subtitle">Access your frequently used features</p>
          </div>
          <div className="quick-actions-grid">
            <Link to="/customer-dashboard/products" className="action-card">
              <div className="action-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 7H18V6C18 3.79 16.21 2 14 2H10C7.79 2 6 3.79 6 6V7H5C3.9 7 3 7.9 3 9V20C3 21.1 3.9 22 5 22H19C20.1 22 21 21.1 21 20V9C21 7.9 20.1 7 19 7ZM10 4H14C15.1 4 16 4.9 16 6V7H8V6C8 4.9 8.9 4 10 4ZM19 20H5V9H19V20Z" fill="currentColor"/>
                  <path d="M12 13C13.1 13 14 12.1 14 11C14 9.9 13.1 9 12 9C10.9 9 10 9.9 10 11C10 12.1 10.9 13 12 13Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Browse Products</h3>
              <p>Explore our wide range of pharmaceutical products</p>
            </Link>
            
            <Link to="/customer-dashboard/orders" className="action-card">
              <div className="action-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19Z" fill="currentColor"/>
                  <path d="M17 8.5H7V10.5H17V8.5Z" fill="currentColor"/>
                  <path d="M15 12.5H7V14.5H15V12.5Z" fill="currentColor"/>
                  <path d="M13 16.5H7V18.5H13V16.5Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>My Orders</h3>
              <p>Track and manage your order history</p>
            </Link>
            
            <Link to="/customer-dashboard/cart" className="action-card">
              <div className="action-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 18C5.9 18 5.01 18.9 5.01 20S5.9 22 7 22S9 21.1 9 20S8.1 18 7 18ZM1 2V4H3L6.6 11.59L5.25 14.04C5.09 14.32 5 14.65 5 15C5 16.1 5.9 17 7 17H19V15H7.42C7.28 15 7.17 14.89 7.17 14.75L7.2 14.63L8.1 13H15.55C16.3 13 16.96 12.59 17.3 11.97L20.88 5H5.21L4.27 3H1ZM17 18C15.9 18 15.01 18.9 15.01 20S15.9 22 17 22S19 21.1 19 20S18.1 18 17 18Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Shopping Cart</h3>
              <p>Review items in your cart and proceed to checkout</p>
            </Link>
            
            <Link to="/customer-dashboard/track-order" className="action-card">
              <div className="action-icon">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12S7.59 4 12 4S20 7.59 20 12S16.41 20 12 20Z" fill="currentColor"/>
                  <path d="M12.5 7H11V13L16.25 16.15L17 14.92L12.5 12.25V7Z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Track Orders</h3>
              <p>Monitor your order status and delivery progress</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact-section" className="customer-contact-section">
        <div className="customer-container">
          <div className="customer-section-header">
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
                  <p>Medigo pvt(Ltd)<br/>Maradana, Colombo 10,Sri Lanka</p>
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
                  <p>+94 752189332<br/>24/7 Emergency Line</p>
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
                  <p>yasithaprabodhana2002@gmail.com</p>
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
              {/* Feedback Message */}
              {submitMessage && (
                <div className={`feedback-message ${submitType}`}>
                  <span className="message-icon">
                    {submitType === 'success' ? '✅' : '❌'}
                  </span>
                  <span>{submitMessage}</span>
                  <button 
                    className="message-close"
                    onClick={() => {
                      setSubmitMessage('');
                      setSubmitType('');
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              <form className="customer-contact-form" onSubmit={handleSubmit}>
                <p><b>Feedback</b></p>
                <div className="form-group">
                  <input 
                    type="text" 
                    name="customer_name"
                    placeholder="Your Name" 
                    value={formData.customer_name}
                    onChange={handleInputChange}
                    required 
                    disabled={isSubmitting}
                  />
                </div>
                <div className="form-group">
                  <input 
                    type="email" 
                    name="customer_email"
                    placeholder="Your Email" 
                    value={formData.customer_email}
                    onChange={handleInputChange}
                    required 
                    disabled={isSubmitting}
                  />
                </div>
                <div className="form-group">
                  <input 
                    type="tel" 
                    name="phone_number"
                    placeholder="Phone Number" 
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="form-group">
                  <select 
                    name="service_type"
                    value={formData.service_type}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="">Select Service</option>
                    <option value="products">Product Inquiry</option>
                    <option value="orders">Order Support</option>
                    <option value="delivery">Delivery Issues</option>
                    <option value="technical">Technical Support</option>
                    <option value="general">General Inquiry</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <textarea 
                    name="message"
                    placeholder="Your Message" 
                    rows="5" 
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  className="customer-btn primary"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  <div className="btn-shine"></div>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}