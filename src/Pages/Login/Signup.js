import React from 'react'
import Navbar from '../../Components/Navbar'
import Footer from '../../Components/Footer'
import './Signup.css'; // Assuming you have a CSS file for styling

export default function Signup() {
  return (
    <div>
        <Navbar/>
        <div style={{
        position: 'relative',
        minHeight: '60vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: "url('/images/imghome.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden'
        }}>
            <div className="home-bg-overlay"></div>
            <div className='content'>
               <br/><br/>

                <form className="Signupform"  onSubmit={handleSubmit}>
                    <div className="signup-field">
                        <label htmlFor="name">Name</label>
                        <input type="text" id="name" name="name" placeholder="Enter your name" required />
                    </div>
                   <div className="signup-field">
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" name="email" placeholder="Enter your email" required />
                    </div>
                    <div className="signup-field">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" name="password" placeholder="Enter your password" required />
                    </div>
                    <div className="signup-field">
                        <label htmlFor="address">Address</label>
                        <input type="text" id="address" name="address" placeholder="Enter your address" required />
                    </div>
                    <button type="submit" className="signup-btn">Sign Up</button>
                    <div className="signup-links">
                        <span className="login-link">
                            Already have an account? <a href="/login">Login</a>
                        </span>

                       
                    </div>

              </form> 
              <br/><br/>


  
            </div>
    </div>
    <Footer/>
    </div>
  )

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    // Set default role as 'customer' (not shown in form)
    data.role = 'customer';
    // TODO: send 'data' to your backend API for registration
    // Example: fetch('/api/signup', { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } })
    // .then(...)
    console.log('Signup data:', data); // For development, remove in production
  }
}
