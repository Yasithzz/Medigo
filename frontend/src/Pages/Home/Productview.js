import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Productview.css';
import Navbar from '../../Components/Navbar';
import Footer from '../../Components/Footer';

// Hero images array like in Home.js
const heroImages = [
  '/images/img1.jpg',
  '/images/img2.jpg',
  '/images/img3.jpg',
  '/images/img4.jpg'
];

export default function Productview() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  // State for rotating hero image
  const [heroImg, setHeroImg] = useState(heroImages[0]);
  
  const navigate = useNavigate();

  // useEffect for rotating background
  useEffect(() => {
    const interval = setInterval(() => {
      setHeroImg(prev => {
        const idx = heroImages.indexOf(prev);
        return heroImages[(idx + 1) % heroImages.length];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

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

  // Filter products based on selected category and search term
  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    filterProducts(category, searchTerm);
  };

  const handleSearch = (search) => {
    setSearchTerm(search);
    filterProducts(selectedCategory, search);
  };

  const filterProducts = (category, search) => {
    let filtered = products;
    
    // Filter by category
    if (category !== 'all') {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // Filter by search term
    if (search) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  };

  // Handle add to cart - redirect to login
  const handleAddToCart = (product) => {
    // Store the product info in localStorage so user can continue after login
    localStorage.setItem('pendingCartItem', JSON.stringify({
      product_id: product.product_id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      returnUrl: '/Productview'
    }));
    
    // Navigate to login page
    navigate('/login');
  };

  // Handle view details
  const handleViewDetails = (product) => {
    // Store product info and redirect to login for detailed view
    localStorage.setItem('pendingProductView', JSON.stringify({
      product_id: product.product_id,
      returnUrl: '/Productview'
    }));
    
    // Navigate to login page
    navigate('/login');
  };

  return (
    <div className="productview-root">
      <Navbar />

      {/* Hero Section with rotating background */}
      <section 
        className="productview-hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(25,118,210,0.4),rgba(0,0,0,0.3)), url('${heroImg}')`
        }}
      >
        <div className="productview-hero-overlay"></div>
        <div className="productview-hero-content">
          <h1 className="productview-hero-title">
            Pharmaceutical <span className="brand-accent">Products</span>
          </h1>
          <p className="productview-hero-subtitle">
            Quality medications and healthcare products for professionals
          </p>
          <p className="productview-login-notice">
            <span className="login-notice-icon">🔐</span>
            Please login to add products to cart and view detailed information
          </p>
        </div>
      </section>

      {/* Filters Section */}
      <section className="productview-filters-section">
        <div className="productview-container">
          <div className="filters-content glass">
            <div className="search-container">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
              />
              <div className="search-icon">🔍</div>
            </div>
            
            <div className="category-filter-container">
              <label className="filter-label">Category:</label>
              <select 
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
            </div>
            
            <div className="product-count">
              <span>Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="productview-products-section">
        <div className="productview-container">
          {loading && (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-message">Loading products...</p>
            </div>
          )}
          
          {error && (
            <div className="error-container glass">
              <div className="error-icon">⚠️</div>
              <p className="error-message">Error: {error}</p>
            </div>
          )}
          
          {!loading && !error && (
            <div className="products-grid">
              {filteredProducts.map((product, index) => (
                <div 
                  className="product-card" 
                  key={product.product_id}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="product-image-container">
                    <img 
                      src={product.image_url || '/images/default-product.jpg'} 
                      alt={product.name} 
                      className="product-image" 
                    />
                    <div className="product-overlay">
                      <button 
                        className="view-details-btn"
                        onClick={() => handleViewDetails(product)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                  
                  <div className="product-content">
                    <div className="product-category-badge">{product.category}</div>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    
                    <div className="product-info">
                      <div className="product-price">Rs. {product.price}</div>
                      <div className="product-stock">
                        <span className={`stock-indicator ${product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                          {product.stock_quantity > 0 ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      className={`add-to-cart-btn ${product.stock_quantity > 0 ? '' : 'disabled'}`}
                      disabled={product.stock_quantity === 0}
                      onClick={() => product.stock_quantity > 0 && handleAddToCart(product)}
                    >
                      {product.stock_quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="no-products-container glass">
              <div className="no-products-icon">📦</div>
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}