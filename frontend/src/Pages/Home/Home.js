import React, { useState, useEffect } from 'react'
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Home.css';
import { Link } from 'react-router-dom';
import UsersList from '../../Components/UserList';
import AdminNavbar from '../../Components/AdminNavbar';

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
    }, 5000); // Change image every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      
      <Navbar/>
      <AdminNavbar/>
      <div style={{
        position: 'relative',
        minHeight: '60vh',
        backgroundImage: "url('/images/imghome.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden'
        }}>
        <div className="home-bg-overlay"></div>
          
        <div className='content'><br/>
         
           <div className='home-header' style={{ minWidth: '320px', paddingLeft: '0', textAlign: 'left', marginLeft: '20px' }}>
              <h1 className='home-title'>Welcome to MEDIgo</h1>
              <p className='home-subtitle' style={{ textAlign: 'left' }}>Your trusted partner in pharmaceutical excellence</p>
            </div>   <UsersList/>
          <div className='content1'>
            <div className='home-hero-img' style={{ background: `url('${heroImg}') center/cover no-repeat` }} />
            <div className='home-hero-content'>
              <h2 className='hero-feature-title'>Why Choose Us?</h2>
              <ul className='hero-feature-list'>
                <li>Fast and reliable pharmaceutical delivery</li>
                <li>Real-time inventory and order tracking</li>
                <li>Secure and transparent transactions</li>
                <li>Expert support for healthcare professionals</li>
                <li>Modern web-based management system</li>
              </ul>
              <div className='hero-cta'>
                <Link to="/Productview" className="hero-btn">Explore Products</Link>
                <Link to="/Services" className="hero-btn secondary">Our Services</Link>
                <Link to="/Contact" className="hero-btn secondary">Contact Us</Link>
              </div>
            </div>
          </div>

         <br/>
        <div>

          
         
        </div>

        </div>
        </div>
      <Footer/>
    </div>
  );
}
