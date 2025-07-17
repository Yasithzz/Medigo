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

           <div className="aboutus-values">
             <h2>Our Core Values</h2>
             <ul>
               <li><b>Integrity:</b> We uphold the highest standards of ethics and transparency in all our operations.</li>
               <li><b>Innovation:</b> We embrace technology to deliver smarter, faster, and more reliable solutions.</li>
               <li><b>Customer Focus:</b> We are dedicated to exceeding the expectations of our clients and partners.</li>
               <li><b>Quality Assurance:</b> We ensure every product and process meets strict regulatory and safety standards.</li>
               <li><b>Collaboration:</b> We believe in teamwork and strong partnerships for sustainable growth.</li>
             </ul>
           </div>

           <div className="aboutus-mission-vision" style={{display: 'flex', flexWrap: 'wrap', gap: '32px', marginTop: '32px'}}>
             <div className="aboutus-mission" style={{flex: '1 1 240px', minWidth: '220px'}}>
               <h2>Our Mission</h2>
               <p>To revolutionize pharmaceutical distribution in Sri Lanka by providing a seamless, secure, and efficient supply management platform that empowers pharmacies, hospitals, and healthcare providers.</p>
             </div>
             <div className="aboutus-vision" style={{flex: '1 1 240px', minWidth: '220px'}}>
               <h2>Our Vision</h2>
               <p>To be the most trusted and innovative pharmaceutical distributor, ensuring every Sri Lankan has timely access to essential medicines.</p>
             </div>
           </div>
          </div>
          <br/>
        </div>
        
        <Footer/>
    </div>
  );
}
