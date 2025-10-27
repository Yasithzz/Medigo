import React, { useState, useEffect } from 'react';
import './ManageProducts.css';

// CategorySelector Component
const CategorySelector = ({ value, onChange, categories, name, required = false }) => {
  const [showAddNew, setShowAddNew] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleSelectChange = (e) => {
    const selectedValue = e.target.value;
    if (selectedValue === 'ADD_NEW') {
      setShowAddNew(true);
      setNewCategory('');
    } else {
      onChange(e);
      setShowAddNew(false);
    }
  };

  const handleAddNewCategory = () => {
    if (newCategory.trim()) {
      // Create a synthetic event to maintain consistency
      const syntheticEvent = {
        target: {
          name: name,
          value: newCategory.trim()
        }
      };
      onChange(syntheticEvent);
      setShowAddNew(false);
      setNewCategory('');
      setIsAddingNew(false);
    }
  };

  const handleCancelAddNew = () => {
    setShowAddNew(false);
    setNewCategory('');
    setIsAddingNew(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddNewCategory();
    } else if (e.key === 'Escape') {
      handleCancelAddNew();
    }
  };

  return (
    <div className="category-selector">
      {!showAddNew ? (
        <select
          name={name}
          value={value}
          onChange={handleSelectChange}
          required={required}
          className="category-dropdown"
        >
          <option value="">Select Category</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
          <option value="ADD_NEW" className="add-new-option">
            ➕ Add New Category
          </option>
        </select>
      ) : (
        <div className="add-new-category">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Enter new category name"
            className="new-category-input"
            autoFocus
          />
          <div className="add-category-buttons">
            <button
              type="button"
              onClick={handleAddNewCategory}
              className="confirm-add-btn"
              disabled={!newCategory.trim()}
            >
              ✓
            </button>
            <button
              type="button"
              onClick={handleCancelAddNew}
              className="cancel-add-btn"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'view', 'edit', 'delete'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Notification state
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  // Form states for editing/adding
  const [formData, setFormData] = useState({
    name: '',
    trade_name: '',
    price: '',
    category: '',
    stock_quantity: '',
    minimum_quantity: '',
    image: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  // Helper function to show notifications
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000); // Hide after 3 seconds
  };

  // Helper function to get trade name - handles both 'trade_name' and 'description'
  const getTradeNameField = (product) => {
    return product.trade_name || product.description || '';
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Fetched products data:', data); // Debug log
      
      if (data.status === 'success') {
        setProducts(data.products || []);
        // Extract unique categories and sort them
        const uniqueCategories = [...new Set(data.products.map(product => product.category))]
          .filter(category => category) // Remove empty categories
          .sort();
        setCategories(uniqueCategories);
      } else {
        throw new Error(data.message || 'Failed to fetch products');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getTradeNameField(product).toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    // Sort products by ID in ascending order
    filtered = filtered.sort((a, b) => a.product_id - b.product_id);

    setFilteredProducts(filtered);
  };

  const handleViewProduct = (product) => {
    console.log('Selected product for view:', product); // Debug log
    setSelectedProduct(product);
    setModalType('view');
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    console.log('Selected product for edit:', product); // Debug log
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      trade_name: getTradeNameField(product), // Use helper function
      price: product.price.toString(),
      category: product.category,
      stock_quantity: product.stock_quantity.toString(),
      minimum_quantity: product.minimum_quantity.toString(),
      image: product.image || ''
    });
    setModalType('edit');
    setShowModal(true);
  };

  const handleDeleteProduct = (product) => {
    setSelectedProduct(product);
    setModalType('delete');
    setShowModal(true);
  };

  const handleAddProduct = () => {
    setFormData({
      name: '',
      trade_name: '',
      price: '',
      category: '',
      stock_quantity: '',
      minimum_quantity: '',
      image: ''
    });
    setShowAddModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // If a new category is added, update categories list
    if (name === 'category' && value && !categories.includes(value)) {
      setCategories(prev => [...prev, value].sort());
    }
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    try {
      console.log('Submitting edit data:', formData); // Debug log
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: selectedProduct.product_id,
          ...formData,
          price: parseFloat(formData.price),
          stock_quantity: parseInt(formData.stock_quantity),
          minimum_quantity: parseInt(formData.minimum_quantity)
        }),
      });

      const data = await response.json();
      console.log('Edit response:', data); // Debug log
      
      if (data.status === 'success') {
        setShowModal(false);
        fetchProducts(); // Refresh the list
        showNotification('Product updated successfully!', 'success');
      } else {
        throw new Error(data.message || 'Failed to update product');
      }
    } catch (err) {
      console.error('Error updating product:', err);
      showNotification('Error updating product: ' + err.message, 'error');
    }
  };

  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    try {
      console.log('Submitting add data:', formData); // Debug log
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          stock_quantity: parseInt(formData.stock_quantity),
          minimum_quantity: parseInt(formData.minimum_quantity)
        }),
      });

      const data = await response.json();
      console.log('Add response:', data); // Debug log
      
      if (data.status === 'success') {
        setShowAddModal(false);
        fetchProducts(); // Refresh the list
        showNotification('Product added successfully!', 'success');
      } else {
        throw new Error(data.message || 'Failed to add product');
      }
    } catch (err) {
      console.error('Error adding product:', err);
      showNotification('Error adding product: ' + err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: selectedProduct.product_id
        }),
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        setShowModal(false);
        fetchProducts(); // Refresh the list
        showNotification('Product deleted successfully!', 'success');
      } else {
        throw new Error(data.message || 'Failed to delete product');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      showNotification('Error deleting product: ' + err.message, 'error');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setShowAddModal(false);
    setSelectedProduct(null);
  };

  const getStockStatus = (stockQuantity, minimumQuantity) => {
    if (stockQuantity === 0) return { status: 'out-of-stock', text: 'Out of Stock' };
    if (stockQuantity <= minimumQuantity) return { status: 'low-stock', text: 'Low Stock' };
    return { status: 'in-stock', text: 'In Stock' };
  };

  return (
    <div className="manage-products-container">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`notification-toast ${notification.type}`}>
          <div className="notification-content">
            <span className="notification-icon">
              {notification.type === 'success' ? '✓' : '⚠️'}
            </span>
            <span className="notification-message">{notification.message}</span>
            <button 
              className="notification-close"
              onClick={() => setNotification({ show: false, message: '', type: '' })}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="manage-products-header">
        <h1>Manage Products</h1>
        <p>View, edit, and manage your product inventory</p>
      </div>

      {/* Controls Section */}
      <div className="controls-section">
        <div className="search-filter-container">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search products by name, trade name, or category..."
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

      {/* Product Count */}
      <div className="product-count">
        <span>Showing {filteredProducts.length} of {products.length} products</span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <p>Error: {error}</p>
          <button onClick={fetchProducts} className="retry-btn">Retry</button>
        </div>
      )}

      {/* Products Table */}
      {!loading && !error && (
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>ID</th>
                <th>Product Name</th>
                <th>Trade Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Min. Qty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock_quantity, product.minimum_quantity);
                console.log('Product image value:', product.image); // Debug log for each product
                return (
                  <tr key={product.product_id}>
                    <td>
                      {product.image && product.image !== '/images/default-product.jpg' ? (
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="product-table-image"
                          onLoad={() => console.log('Image loaded successfully:', product.image)}
                          onError={(e) => {
                            console.log('Image failed to load:', product.image);
                            e.target.style.display = 'none';
                            // Show error message next to the cell
                            const errorDiv = document.createElement('div');
                            errorDiv.textContent = 'Failed to load';
                            errorDiv.style.color = 'red';
                            errorDiv.style.fontSize = '10px';
                            e.target.parentNode.appendChild(errorDiv);
                          }}
                        />
                      ) : (
                        <div className="product-table-image" style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f0f0f0',
                          color: '#999',
                          fontSize: '12px'
                        }}>
                          No Image
                        </div>
                      )}
                    </td>
                    <td>{product.product_id}</td>
                    <td className="product-name-cell">{product.name}</td>
                    <td>{getTradeNameField(product)}</td>
                    <td>
                      <span className="category-badge">{product.category}</span>
                    </td>
                    <td className="price-cell">Rs. {parseFloat(product.price).toFixed(2)}</td>
                    <td>{product.stock_quantity}</td>
                    <td>{product.minimum_quantity}</td>
                    <td>
                      <span className={`stock-status ${stockStatus.status}`}>
                        {stockStatus.text}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn view-btn"
                          onClick={() => handleViewProduct(product)}
                        >
                          👁️
                        </button>
                        <button
                          className="action-btn edit-btn"
                          onClick={() => handleEditProduct(product)}
                        >
                          ✏️
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteProduct(product)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="no-products">
              <div className="no-products-icon">📦</div>
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      )}

      {/* View/Edit/Delete Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalType === 'view' && '👁️ Product Details'}
                {modalType === 'edit' && '✏️ Edit Product'}
                {modalType === 'delete' && '🗑️ Delete Product'}
              </h3>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              {modalType === 'view' && selectedProduct && (
                <div className="product-details">
                  {selectedProduct.image && selectedProduct.image !== '/images/default-product.jpg' && (
                    <div className="product-image-section">
                      <img 
                        src={selectedProduct.image} 
                        alt={selectedProduct.name}
                        className="product-detail-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="detail-row">
                    <span className="detail-label">Product ID:</span>
                    <span className="detail-value">{selectedProduct.product_id}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{selectedProduct.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Trade Name:</span>
                    <span className="detail-value">{getTradeNameField(selectedProduct)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">
                      <span className="category-badge">{selectedProduct.category}</span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value price">Rs. {parseFloat(selectedProduct.price).toFixed(2)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Stock Quantity:</span>
                    <span className="detail-value">{selectedProduct.stock_quantity}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Minimum Quantity:</span>
                    <span className="detail-value">{selectedProduct.minimum_quantity}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className="detail-value">
                      <span className={`stock-status ${getStockStatus(selectedProduct.stock_quantity, selectedProduct.minimum_quantity).status}`}>
                        {getStockStatus(selectedProduct.stock_quantity, selectedProduct.minimum_quantity).text}
                      </span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Image URL:</span>
                    <span className="detail-value image-url">{selectedProduct.image || 'No image URL'}</span>
                  </div>
                </div>
              )}

              {modalType === 'edit' && (
                <form onSubmit={handleSubmitEdit} className="product-form">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Trade Name *</label>
                    <input
                      type="text"
                      name="trade_name"
                      value={formData.trade_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Price *</label>
                      <input
                        type="number"
                        step="0.01"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Category *</label>
                      <CategorySelector
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        categories={categories}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Stock Quantity *</label>
                      <input
                        type="number"
                        name="stock_quantity"
                        value={formData.stock_quantity}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Minimum Quantity *</label>
                      <input
                        type="number"
                        name="minimum_quantity"
                        value={formData.minimum_quantity}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Image URL</label>
                    <input
                      type="url"
                      name="image"
                      value={formData.image}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                    <span className="form-help">Enter a valid image URL (optional)</span>
                    {formData.image && (
                      <div className="image-preview">
                        <img 
                          src={formData.image} 
                          alt="Preview"
                          className="form-image-preview"
                          onLoad={() => console.log('Preview image loaded:', formData.image)}
                          onError={(e) => {
                            console.log('Preview image failed to load:', formData.image);
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={closeModal}>
                      Cancel
                    </button>
                    <button type="submit" className="save-btn">
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {modalType === 'delete' && selectedProduct && (
                <div className="delete-confirmation">
                  <div className="warning-icon">⚠️</div>
                  <p>Are you sure you want to delete the product:</p>
                  <p className="product-name-highlight">"{selectedProduct.name}"</p>
                  <p className="warning-text">This action cannot be undone.</p>
                  <div className="form-actions">
                    <button className="cancel-btn" onClick={closeModal}>
                      Cancel
                    </button>
                    <button className="delete-confirm-btn" onClick={confirmDelete}>
                      Delete Product
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>➕ Add New Product</h3>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              <form onSubmit={handleSubmitAdd} className="product-form">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Trade Name *</label>
                  <input
                    type="text"
                    name="trade_name"
                    value={formData.trade_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <CategorySelector
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      categories={categories}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Stock Quantity *</label>
                    <input
                      type="number"
                      name="stock_quantity"
                      value={formData.stock_quantity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Minimum Quantity *</label>
                    <input
                      type="number"
                      name="minimum_quantity"
                      value={formData.minimum_quantity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                  <span className="form-help">Enter a valid image URL (optional)</span>
                  {formData.image && (
                    <div className="image-preview">
                      <img 
                        src={formData.image} 
                        alt="Preview"
                        className="form-image-preview"
                        onLoad={() => console.log('Add form preview image loaded:', formData.image)}
                        onError={(e) => {
                          console.log('Add form preview image failed to load:', formData.image);
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="save-btn">
                    Add Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}