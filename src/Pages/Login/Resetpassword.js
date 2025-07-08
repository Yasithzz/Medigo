import React from 'react'
import Navbar from '../../Components/Navbar'
import Footer from '../../Components/Footer'

export default function Resetpassword() {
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
                <h2>Reset pw (Reset Page)</h2>

            </div>
    </div>
    <Footer/>
    </div>
  )
}
