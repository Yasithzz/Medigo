import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import './ManageProduct.css';

export default function ManageProduct() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Get product data from navigation state or initialize empty
  const productFromState = location.state?.product;
  const mode = location.state?.mode || (id ? 'edit' : 'list');
  
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'view', 'edit', 'delete', 'add'
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form data for editing/adding - ✅ Added minimum_quantity
  const [formData, setFormData] = useState({
    product_id: '',
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    minimum_quantity: '', // ✅ Added this field
    category: '',
    image_url: ''
  });

  useEffect(() => {
    fetchProducts();
    
    // Only auto-open modal for adding new products, not for regular navigation
    if (mode === 'add') {
      setModalType('add');
      setShowModal(true);
    }
    // Remove auto-edit modal logic - let users choose their actions from the table
  }, [mode]);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // ✅ Fixed API URL (removed capital M)
      const response = await fetch('http://localhost/medigo/backend/api/Home/productView.php');
      const data = await response.json();
      
      if (data.status === 'success') {
        setProducts(data.products);
        setFilteredProducts(data.products);
        
        // Extract unique categories
        const uniqueCategories = [...new Set(data.products.map(product => product.category))];
        setCategories(uniqueCategories);
      } else {
        setError(data.message || 'Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to connect to server');
    }
    setLoading(false);
  };

  const filterProducts = () => {
    let filtered = products;
    
    // Filter by category
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setModalType('view');
    setShowModal(true);
  };

  // ✅ Fixed editProduct to include minimum_quantity
  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setFormData({
      product_id: product.product_id || product.p_id || '',
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      minimum_quantity: product.minimum_quantity || '', // ✅ Added this
      category: product.category || '',
      image_url: product.image_url || product.image || ''
    });
    setModalType('edit');
    setShowModal(true);
  };

  const handleDeleteProduct = (product) => {
    setSelectedProduct(product);
    setModalType('delete');
    setShowModal(true);
  };

  // ✅ Fixed addProduct to include minimum_quantity
  const handleAddProduct = () => {
    setFormData({
      product_id: '',
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      minimum_quantity: '', // ✅ Added this field
      category: '',
      image_url: ''
    });
    setModalType('add');
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ✅ Fixed handleSubmitEdit - removed hardcoded minimum_quantity
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // ✅ Added minimum_quantity to validation
    if (!formData.name || !formData.category || !formData.price || !formData.stock_quantity || !formData.minimum_quantity) {
      setError('Please fill in all required fields including minimum quantity');
      return;
    }

    if (!formData.product_id) {
      setError('Product ID is missing. Please try again.');
      return;
    }

    try {
      console.log('Sending update data:', formData); // Debug log

      // ✅ Fixed API URL (removed capital M)
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: formData.product_id,
          name: formData.name,
          trade_name: formData.name, // Using name as trade_name for compatibility
          description: formData.description,
          price: parseFloat(formData.price),
          stock_quantity: parseInt(formData.stock_quantity),
          minimum_quantity: parseInt(formData.minimum_quantity), // ✅ Use actual form value
          category: formData.category,
          image: formData.image_url
        })
      });

      console.log('Response status:', response.status); // Debug log

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Response data:', data); // Debug log
      
      if (data.status === 'success') {
        setSuccess('Product updated successfully!');
        setShowModal(false);
        fetchProducts(); // Refresh the list
        
        setTimeout(() => {
          setSuccess('');
        }, 3000);
      } else {
        setError(data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(`Failed to update product: ${error.message}`);
    }
  };

  // ✅ Fixed handleSubmitAdd - removed hardcoded minimum_quantity
  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // ✅ Added minimum_quantity to validation
    if (!formData.name || !formData.category || !formData.price || !formData.stock_quantity || !formData.minimum_quantity) {
      setError('Please fill in all required fields including minimum quantity');
      return;
    }

    try {
      console.log('Sending add data:', formData); // Debug log

      // ✅ Fixed API URL (removed capital M)
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          trade_name: formData.name, // Using name as trade_name for compatibility
          description: formData.description,
          price: parseFloat(formData.price),
          stock_quantity: parseInt(formData.stock_quantity),
          minimum_quantity: parseInt(formData.minimum_quantity), // ✅ Use actual form value
          category: formData.category,
          image: formData.image_url
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Add response:', data); // Debug log
      
      if (data.status === 'success') {
        setSuccess('Product added successfully!');
        setShowModal(false);
        fetchProducts(); // Refresh the list
        
        setTimeout(() => {
          setSuccess('');
        }, 3000);
      } else {
        setError(data.message || 'Add failed');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(`Failed to add product: ${error.message}`);
    }
  };

  const confirmDelete = async () => {
    try {
      // ✅ Fixed API URL (removed capital M)
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          product_id: selectedProduct.product_id || selectedProduct.p_id 
        })
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        setSuccess('Product deleted successfully!');
        setShowModal(false);
        fetchProducts(); // Refresh the list
        
        setTimeout(() => {
          setSuccess('');
        }, 3000);
      } else {
        setError(data.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to delete product');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setSelectedProduct(null);
    setError('');
  };

  // ✅ Updated to use both stock_quantity and minimum_quantity for status
  const getStockStatus = (stockQuantity, minimumQuantity = 10) => {
    if (stockQuantity === 0) return 'out-of-stock';
    if (stockQuantity <= minimumQuantity) return 'low-stock';
    return 'in-stock';
  };

  const getStockStatusText = (stockQuantity, minimumQuantity = 10) => {
    if (stockQuantity === 0) return 'Out of Stock';
    if (stockQuantity <= minimumQuantity) return 'Low Stock';
    return 'In Stock';
  };

  const handleBackToProducts = () => {
    navigate('/inventory-dashboard/products');
  };

  return (
    <div className="inventory-manage-products-container">
      <div className="inventory-manage-products-header">
        <div className="header-top">
          <div className="header-left">
            <h1>Inventory Stock Management</h1>
            <p>Manage your pharmaceutical inventory and stock levels</p>
          </div>
          <button className="back-to-products-btn" onClick={handleBackToProducts}>
            ← Back to Products View
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✅</span>
          {success}
        </div>
      )}

      {/* Controls Section */}
      <div className="controls-section">
        <div className="search-filter-container">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search products by name, description, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="search-icon">🔍</div>
          </div>
          
          <div className="filter-container">
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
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
        </div>
        
        <button className="add-product-btn" onClick={handleAddProduct}>
          + Add New Product
        </button>
      </div>

      <div className="product-count">
        Showing {filteredProducts.length} of {products.length} products
      </div>

      {/* Main Content */}
      {loading && !showModal && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading inventory...</p>
        </div>
      )}

      {error && !loading && (
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading Products</h3>
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchProducts}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="products-table-container">
          {filteredProducts.length > 0 ? (
            <table className="products-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Min. Qty</th> {/* ✅ Added Minimum Quantity column */}
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.product_id || product.p_id}>
                    <td>
                      <img 
                        src={product.image_url || product.image || '/images/default-product.jpg'} 
                        alt={product.name}
                        className="product-table-image"
                        onClick={() => handleViewProduct(product)}
                      />
                    </td>
                    <td className="product-name-cell">{product.name}</td>
                    <td>
                      <span className="category-badge">{product.category}</span>
                    </td>
                    <td className="price-cell">Rs. {product.price}</td>
                    <td>{product.stock_quantity} units</td>
                    <td>{product.minimum_quantity || 'N/A'} units</td> {/* ✅ Show minimum quantity */}
                    <td>
                      <span className={`stock-status ${getStockStatus(product.stock_quantity, product.minimum_quantity)}`}>
                        {getStockStatusText(product.stock_quantity, product.minimum_quantity)}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn view-btn"
                          onClick={() => handleViewProduct(product)}
                          title="View Details"
                        >
                          👁️
                        </button>
                        <button 
                          className="action-btn edit-btn"
                          onClick={() => handleEditProduct(product)}
                          title="Edit Product"
                        >
                          ✏️
                        </button>
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteProduct(product)}
                          title="Delete Product"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-products">
              <div className="no-products-icon">📦</div>
              <h3>No products found</h3>
              <p>Try adjusting your search criteria or add new products to your inventory.</p>
              <button className="add-product-btn" onClick={handleAddProduct}>
                Add Your First Product
              </button>
            </div>
          )}
        </div>
      )}

      {/* Additional spacing after table */}
      <div className="table-bottom-spacer"></div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalType === 'view' && 'Product Details'}
                {modalType === 'edit' && 'Edit Product'}
                {modalType === 'add' && 'Add New Product'}
                {modalType === 'delete' && 'Delete Product'}
              </h3>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>
            
            <div className="modal-body">
              {modalType === 'view' && selectedProduct && (
                <div className="product-details">
                  {(selectedProduct.image_url || selectedProduct.image) && (
                    <div className="product-image-section">
                      <img 
                        src={selectedProduct.image_url || selectedProduct.image} 
                        alt={selectedProduct.name}
                        className="product-detail-image"
                      />
                    </div>
                  )}
                  
                  <div className="detail-row">
                    <span className="detail-label">Product ID:</span>
                    <span className="detail-value">#{selectedProduct.product_id || selectedProduct.p_id}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{selectedProduct.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">
                      <span className="category-badge">{selectedProduct.category}</span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value price">Rs. {selectedProduct.price}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Stock Quantity:</span>
                    <span className="detail-value">{selectedProduct.stock_quantity} units</span>
                  </div>
                  {/* ✅ Added minimum quantity display */}
                  <div className="detail-row">
                    <span className="detail-label">Minimum Quantity:</span>
                    <span className="detail-value">{selectedProduct.minimum_quantity || 'Not set'} units</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className="detail-value">
                      <span className={`stock-status ${getStockStatus(selectedProduct.stock_quantity, selectedProduct.minimum_quantity)}`}>
                        {getStockStatusText(selectedProduct.stock_quantity, selectedProduct.minimum_quantity)}
                      </span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Description:</span>
                    <span className="detail-value">{selectedProduct.description || 'No description available'}</span>
                  </div>
                </div>
              )}

              {(modalType === 'edit' || modalType === 'add') && (
                <form onSubmit={modalType === 'edit' ? handleSubmitEdit : handleSubmitAdd} className="product-form">
                  {/* Show product ID for edit mode (hidden field) */}
                  {modalType === 'edit' && (
                    <input
                      type="hidden"
                      name="product_id"
                      value={formData.product_id}
                    />
                  )}
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Product Name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter product name"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="category">Category *</label>
                      <input
                        type="text"
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter category"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="price">Price (Rs.) *</label>
                      <input
                        type="number"
                        id="price"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="stock_quantity">Stock Quantity *</label>
                      <input
                        type="number"
                        id="stock_quantity"
                        name="stock_quantity"
                        value={formData.stock_quantity}
                        onChange={handleInputChange}
                        required
                        min="0"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* ✅ Added minimum_quantity input field */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="minimum_quantity">Minimum Quantity *</label>
                      <input
                        type="number"
                        id="minimum_quantity"
                        name="minimum_quantity"
                        value={formData.minimum_quantity}
                        onChange={handleInputChange}
                        required
                        min="0"
                        placeholder="0"
                      />
                      <small className="form-help">Alert will be triggered when stock falls below this level</small>
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="image_url">Image URL</label>
                      <input
                        type="url"
                        id="image_url"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleInputChange}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </div>

                  {formData.image_url && (
                    <div className="image-preview">
                      <img 
                        src={formData.image_url} 
                        alt="Preview" 
                        className="form-image-preview"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Enter product description"
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={closeModal}>
                      Cancel
                    </button>
                    <button type="submit" className="save-btn" disabled={loading}>
                      {loading ? 'Saving...' : (modalType === 'add' ? 'Add Product' : 'Update Product')}
                    </button>
                  </div>
                </form>
              )}

              {modalType === 'delete' && selectedProduct && (
                <div className="delete-confirmation">
                  <div className="warning-icon">⚠️</div>
                  <h3>Are you sure you want to delete this product?</h3>
                  <div className="product-name-highlight">{selectedProduct.name}</div>
                  <p className="warning-text">This action cannot be undone. All product data will be permanently removed.</p>
                  
                  <div className="form-actions">
                    <button className="cancel-btn" onClick={closeModal}>
                      Cancel
                    </button>
                    <button className="delete-confirm-btn" onClick={confirmDelete} disabled={loading}>
                      {loading ? 'Deleting...' : 'Delete Product'}
                    </button>
                    </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}