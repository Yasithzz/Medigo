import React, { useEffect, useState } from 'react';
import './Productview.css';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';
import axios from 'axios'; // Make sure to install axios with `npm install axios`

export default function Productview() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Replace with your actual API endpoint
    axios.get('http://localhost:5000/api/products')
      .then(response => {
        setProducts(response.data);
      })
      .catch(error => {
        console.error('Error fetching products:', error);
      });
  }, []);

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

          <div className="product-list-container">
            <h2 className="product-list-title">Product List</h2>
            <div className="product-list">
              {products.map(product => (
                <div className="product-card" key={product.id}>
                  <img src={product.image} alt={product.name} className="product-image" />
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.description}</p>
                  <div className="product-price">{product.price}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
      <Footer/>
    </div>
  );
}
