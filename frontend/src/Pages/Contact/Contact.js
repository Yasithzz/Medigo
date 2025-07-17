import React from 'react'
import Navbar from '../../Components/Navbar'
import Footer from '../../Components/Footer'
import './Contact.css'

export default function Contact() {
  return (
    <div>
        <Navbar/>
        
        <div className="contact-bg" style={{
             position: "relative",
             minHeight: "100vh",
             backgroundImage: `url("/images/imghome.jpg")`,
             backgroundSize: "cover",
             backgroundPosition: "center",
             backgroundRepeat: "no-repeat",
             overflow: "hidden",}}>

               <div className="home-bg-overlay"></div>
                <div className='content'>

        {/* Company Location Map */}
        <div className="contact-container">
          <h2 className="contact-location-title">Our Location</h2>
          <iframe
            title="Company Location"
            className="contact-map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.993049073964!2d81.0532654749956!3d6.990409993019998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae464b2e2e2e2e3%3A0x7e2e2e2e2e2e2e2e!2sUva%20Wellassa%20University!5e0!3m2!1sen!2slk!4v1719740000000!5m2!1sen!2slk"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
          {/* Google Maps Link */}
          <a href="https://maps.app.goo.gl/QyP95FzgVEDtsh159" target="_blank" rel="noopener noreferrer" className="contact-map-link">
            View on Google Maps
          </a>
        </div>
        {/* End Company Location Map */}
        
        <br/><br/>
        </div>
      </div>
        <Footer/>
    
    </div>
  )
}
