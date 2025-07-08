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
               

                <form className="Signupform">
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
                    <button type="submit" className="signup-btn">Sign Up</button>
                    <div className="signup-links">
                        <span className="login-link">
                            Already have an account? <a href="/login">Login</a>
                        </span>

                       
                    </div>

              </form> 


  
            </div>
    </div>
    <Footer/>
    </div>
  )
}
