import React, { useEffect, useState } from 'react';
import './Productview.css';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';

export default function Productview() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Fetch products from your PHP backend
    console.log('Attempting to fetch products...');
    fetch('http://localhost/Medigo/backend/api/Home/productView.php')
      .then(response => {
        console.log('Response status:', response.status);
        return response.json();
      })
      .then(data => {
        console.log('Response data:', data);
        if (data.status === 'success') {
          setProducts(data.products);
          setFilteredProducts(data.products);
          
          // Extract unique categories
          const uniqueCategories = [...new Set(data.products.map(product => product.category))];
          setCategories(uniqueCategories);
        } else {
          setError(data.message || 'Failed to fetch products');
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching products:', error);
        setError('Failed to connect to server');
        setLoading(false);
      });
  }, []);

  // Filter products based on selected category
  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    if (category === 'all') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      );
      setFilteredProducts(filtered);
    }
  };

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
            
            {/* Category Filter */}
            <div className="filter-container">
              <label htmlFor="category-filter" className="filter-label">Filter by Category:</label>
              <select 
                id="category-filter"
                value={selectedCategory} 
                onChange={(e) => handleCategoryFilter(e.target.value)}
                className="category-filter"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <span className="product-count">
                Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            {loading && <p className="loading-message">Loading products...</p>}
            {error && <p className="error-message">Error: {error}</p>}
            <div className="product-list">
              {filteredProducts.map(product => (
                <div className="product-card" key={product.product_id}>
                  <img 
                    src={product.image_url || '/images/default-product.jpg'} 
                    alt={product.name} 
                    className="product-image" 
                  />
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.description}</p>
                  <div className="product-info">
                    <div className="product-price">Rs. {product.price}</div>
                    <div className="product-category">{product.category}</div>
                    <div className="product-stock">Stock Available: {product.stock_quantity}</div>
                    
                  </div>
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
