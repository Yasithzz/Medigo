import React from 'react'
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Home.css';
import { Link } from 'react-router-dom';




export default function Home() {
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

         <div className='home-header' style={{ marginLeft: '6vw' }}>
        <h1 className='home-title'>Welcome to MEDIgo</h1>
        <p className='home-subtitle'>Your trusted partner in pharmaceutical excellence</p>
      </div>
      <br/><br/>

     
      
      <br/><br/>
      <div className='center-product-box'>
        <div className='showproduct'>
          <Link to="/Productview" className="product-details-link-box">
            <div className="product-details-title">Featured Product</div>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="#1976d2" viewBox="0 0 20 20" style={{ marginBottom: '-4px' }}>
              <circle cx="9" cy="9" r="7" stroke="#1976d2" strokeWidth="2" fill="#e3f2fd" />
              <path d="M12.9 14.32a8 8 0 1 1 1.41-1.41l4.39 4.39a1 1 0 0 1-1.41 1.41l-4.39-4.39zm-5.9-1.32a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" fill="#1976d2"/>
            </svg>
            <span style={{ fontWeight: 600, fontSize: '1.15rem', color: '#1976d2', marginLeft: '8px' }}>Product Details</span>
            <div className="product-details-desc">
              Discover more about our best-selling pharmaceutical products, quality guaranteed and delivered fast.
            </div>
          </Link>
        </div>
      </div>
      
      </div>
    </div>
    <Footer/>
     </div>
      
  );
}
