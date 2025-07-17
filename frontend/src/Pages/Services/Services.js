import React, { useState } from 'react'
import './Services.css';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';

const serviceDetails = [
  {
    img: '/images/img2.jpg',
    title: 'Inventory Management',
    desc: 'Real-time tracking and management of pharmaceutical stock levels, expiry dates, and batch numbers for maximum accuracy.',
    popup: 'Keep your inventory accurate and up-to-date with automated tracking.'
  },
  {
    img: '/images/img3.jpg',
    title: 'Order Processing',
    desc: 'Streamlined order placement, approval, and fulfillment with automated notifications and status updates.',
    popup: 'Process orders faster and reduce manual errors.'
  },
  {
    img: '/images/img4.jpg',
    title: 'Sales & Analytics',
    desc: 'Comprehensive sales dashboards, analytics, and reporting to help you make data-driven decisions and grow your business.',
    popup: 'Gain insights into your sales and performance.'
  },
  {
    img: '/images/img1.jpg',
    title: 'Delivery Management',
    desc: 'Efficient delivery scheduling, route optimization, and real-time tracking for timely and secure pharmaceutical deliveries.',
    popup: 'Optimize delivery routes and track shipments in real time.'
  }
];

export default function Services() {
  const [hovered, setHovered] = useState(null);

  return (
    <div>
      <Navbar/>
      <div style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundImage: "url('/images/imghome.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden'
      }}>
        <div className="home-bg-overlay"></div>
        <div className='content'>
          <div className="services-hero">
            <h1 className="services-title">Our Services</h1>
            <p className="services-desc">
              At <span className="brand-highlight">Medigo Distributors</span>, we bring modern digital efficiency to the pharmaceutical supply chain.<br/>
              Our newly designed <b>Web-Based Pharmaceutical Supply Management System</b> is built to address the challenges faced by traditional wholesale distributors — ensuring <span className="services-keyword">accuracy</span>, <span className="services-keyword">transparency</span>, and <span className="services-keyword">speed</span> in every transaction.
            </p>
          </div>
          <div className="services-list">
            {serviceDetails.map((service, idx) => (
              <a
                href="/login"
                className="service-card"
                key={service.title}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                style={{ position: 'relative', textDecoration: 'none', color: 'inherit' }}
              >
                <img src={service.img} alt={service.title} className="service-img" />
                <h2>{service.title}</h2>
                <p>{service.desc}</p>
                {hovered === idx && (
                  <div className="service-popup">
                    {service.popup}
                  </div>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
      <Footer/>
    </div>
  );
}
