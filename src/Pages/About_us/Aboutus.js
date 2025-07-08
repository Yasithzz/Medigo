import React from 'react'
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import './Aboutus.css';
export default function Aboutus() {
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
          
          
           <div className='aboutus-hero'>
             <h1 className='aboutus-title'>About Medigo Distributors</h1>
             <p className='aboutus-desc'>
              Medigo Distributors is proud to lead the transformation of pharmaceutical wholesale operations in Sri Lanka through a modern, intelligent, and web-enabled solution.<br/><br/>
              In a time when traditional methods such as handwritten ledgers and spreadsheets cause delays, errors, and critical supply failures, our <b>Wholesale Pharmaceutical Supply Management System</b> delivers a complete and reliable answer.<br/><br/>
              We aim to eliminate inefficiencies in medicine procurement, warehousing, and delivery through <span className="aboutus-keyword">automation</span>, <span className="aboutus-keyword">real-time monitoring</span>, and <span className="aboutus-keyword">secure digital workflows</span>.<br/>
              With a strong focus on <span className="aboutus-keyword">stock visibility</span>, <span className="aboutus-keyword">customer satisfaction</span>, and <span className="aboutus-keyword">compliance</span> with pharmaceutical regulations, our system is designed to be the trusted backbone of wholesale medicine distribution.
             </p>
            </div>
          </div>
        </div>
       <Footer/>
    </div>
  )
}
