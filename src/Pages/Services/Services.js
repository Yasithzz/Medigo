import React from 'react'
import './Services.css';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';

export default function Services() {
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
      </div>
        
        </div>
        <Footer/>
    </div>
  )
}
