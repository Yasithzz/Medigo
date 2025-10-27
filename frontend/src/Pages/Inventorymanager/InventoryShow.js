import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Inventoryshow.css';

export default function InventoryShow() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const navigate = useNavigate();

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

  // Updated: Navigate to stock route for manage product
  const handleManageProduct = (product) => {
    // Navigate to Stock/ManageProduct with product data - this will set navbar to "Stock"
    navigate('/inventory-dashboard/stock', { 
      state: { 
        product: product,
        mode: 'edit'
      } 
    });
  };

  // Updated: Navigate to stock route for add new product
  const handleAddNewProduct = () => {
    // Navigate to Stock/ManageProduct for adding - this will set navbar to "Stock"
    navigate('/inventory-dashboard/stock', { 
      state: { 
        mode: 'add'
      } 
    });
  };

  return (
    <div className="inventory-show-root">
      {/* Professional Header Section */}
      <section className="inventory-show-header-section">
        <div className="inventory-show-container">
          <div className="inventory-show-header-content">
            <div className="header-left">
              <h1 className="inventory-show-title">
                Product <span className="inventory-accent">Inventory</span>
              </h1>
              <p className="inventory-show-subtitle">
                Manage and monitor your pharmaceutical inventory
              </p>
            </div>
            <div className="header-actions">
              <button 
                className="add-product-btn"
                onClick={handleAddNewProduct}
              >
                <span className="btn-icon">+</span>
                Add New Product
              </button>
            </div>
          </div>
          
          {/* Stats Dashboard */}
          <div className="inventory-show-stats">
            <div className="stat-card">
              <div className="stat-icon">📦</div>
              <div className="stat-info">
                <span className="stat-number">{products.length}</span>
                <span className="stat-label">Total Products</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <span className="stat-number">{products.filter(p => p.stock_quantity > 0).length}</span>
                <span className="stat-label">In Stock</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⚠️</div>
              <div className="stat-info">
                <span className="stat-number">{products.filter(p => p.stock_quantity === 0).length}</span>
                <span className="stat-label">Out of Stock</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <span className="stat-number">{categories.length}</span>
                <span className="stat-label">Categories</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Filters Section */}
      <section className="inventory-show-filters-section">
        <div className="inventory-show-container">
          <div className="inventory-filters-content">
            <div className="filters-left">
              <div className="inventory-search-container">
                <input
                  type="text"
                  placeholder="Search products by name or description..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="inventory-search-input"
                />
                <div className="inventory-search-icon">🔍</div>
              </div>
              
              <div className="inventory-category-filter-container">
                <label className="inventory-filter-label">Filter by Category:</label>
                <select 
                  value={selectedCategory} 
                  onChange={(e) => handleCategoryFilter(e.target.value)}
                  className="inventory-category-filter"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="filters-right">
              <div className="inventory-product-count">
                Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="inventory-show-products-section">
        <div className="inventory-show-container">
          {loading && (
            <div className="inventory-loading-container">
              <div className="inventory-loading-spinner"></div>
              <p className="inventory-loading-message">Loading inventory...</p>
            </div>
          )}
          
          {error && (
            <div className="inventory-error-container">
              <div className="inventory-error-icon">⚠️</div>
              <p className="inventory-error-message">Error: {error}</p>
              <button 
                className="retry-btn"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
            </div>
          )}
          
          {!loading && !error && (
            <div className="inventory-products-grid">
              {filteredProducts.map((product, index) => (
                <div 
                  className="inventory-product-card" 
                  key={product.product_id}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="inventory-product-header">
                    <div className="inventory-product-category-badge">
                      {product.category}
                    </div>
                    <div className={`inventory-stock-status ${product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}`}>
                      {product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                    </div>
                  </div>
                  
                  <div className="inventory-product-image-container">
                    <img 
                      src={product.image_url || '/images/default-product.jpg'} 
                      alt={product.name} 
                      className="inventory-product-image" 
                    />
                  </div>
                  
                  <div className="inventory-product-content">
                    <h3 className="inventory-product-name">{product.name}</h3>
                    <p className="inventory-product-description">{product.description}</p>
                    
                    <div className="inventory-product-details">
                      <div className="detail-row">
                        <span className="detail-label">Price:</span>
                        <span className="detail-value price">Rs. {product.price}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Stock:</span>
                        <span className="detail-value stock">{product.stock_quantity} units</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Product ID:</span>
                        <span className="detail-value id">#{product.product_id}</span>
                      </div>
                    </div>
                    
                    <button 
                      className="inventory-manage-product-btn"
                      onClick={() => handleManageProduct(product)}
                    >
                      <span className="btn-icon">⚙️</span>
                      Manage Product
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="inventory-no-products-container">
              <div className="inventory-no-products-icon">📦</div>
              <h3>No products found</h3>
              <p>Try adjusting your search criteria or add new products to your inventory</p>
              <button 
                className="add-product-btn secondary"
                onClick={handleAddNewProduct}
              >
                Add New Product
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}