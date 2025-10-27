import React, { useState, useEffect } from 'react';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      setError('Please login to view orders');
      setLoading(false);
      return;
    }

    fetch(`http://localhost/medigo/backend/api/getUserOrders.php?user_id=${userId}`)
      .then(res => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('API endpoint not found. Please check server configuration.');
          }
          throw new Error(`Server error: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.status === 'success') {
          setOrders(data.orders || []);
          setFilteredOrders(data.orders || []);
        } else {
          throw new Error(data.message || 'Failed to fetch orders');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching orders:', err);
        setError(
          err.message === 'Failed to fetch' 
            ? 'Unable to connect to server. Please check if XAMPP is running.'
            : err.message
        );
        setLoading(false);
      });
  }, [userId]);

  // Filter and sort orders
  useEffect(() => {
    let filtered = [...orders];

    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter(order => 
        order.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Filter by date range
    if (dateFilter) {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.order_date);
            return orderDate >= filterDate;
          });
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.order_date);
            return orderDate >= filterDate;
          });
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.order_date);
            return orderDate >= filterDate;
          });
          break;
        case '3months':
          filterDate.setMonth(now.getMonth() - 3);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.order_date);
            return orderDate >= filterDate;
          });
          break;
        default:
          break;
      }
    }

    // Sort orders
    filtered.sort((a, b) => {
      const dateA = new Date(a.order_date);
      const dateB = new Date(b.order_date);
      
      if (sortOrder === 'newest') {
        return dateB - dateA;
      } else {
        return dateA - dateB;
      }
    });

    setFilteredOrders(filtered);
  }, [orders, statusFilter, dateFilter, sortOrder]);

  // Clear all filters
  const clearFilters = () => {
    setStatusFilter('');
    setDateFilter('');
    setSortOrder('newest');
  };

  // Date is already formatted from the backend
  const formatDate = (dateString) => dateString;

  // Function to get status color and display text
  const getStatusInfo = (status) => {
    const statusMap = {
      'pending': { color: '#f57c00', text: 'Pending' },
      'processing': { color: '#1976d2', text: 'Processing' },
      'shipped': { color: '#7b1fa2', text: 'Shipped' },
      'delivered': { color: '#2e7d32', text: 'Delivered' },
      'cancelled': { color: '#d32f2f', text: 'Cancelled' },
      'confirmed': { color: '#4caf50', text: 'Confirmed' } // Show confirmed status with its own color
    };
    
    const defaultStatus = { color: '#757575', text: status };
    return statusMap[status.toLowerCase()] || defaultStatus;
  };

  if (loading) {
    return (
      <div className="orders-root">
        <div className="orders-container">
          <div className="loading-message">Loading orders...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-root">
        <div className="orders-container">
          <div className="error-container">
            <div className="error-message">{error}</div>
            <button 
              className="retry-button"
              onClick={() => {
                setError(null);
                setLoading(true);
                if (userId) {
                  fetch(`http://localhost/medigo/backend/api/getUserOrders.php?user_id=${userId}`)
                    .then(res => {
                      if (!res.ok) {
                        throw new Error(`HTTP error! status: ${res.status}`);
                      }
                      return res.json();
                    })
                    .then(data => {
                      if (data.status === 'success') {
                        setOrders(data.orders || []);
                        setFilteredOrders(data.orders || []);
                      } else {
                        throw new Error(data.message || 'Failed to fetch orders');
                      }
                      setLoading(false);
                    })
                    .catch(err => {
                      console.error('Error fetching orders:', err);
                      setError(err.message || 'Failed to connect to server. Please check your connection and try again.');
                      setLoading(false);
                    });
                }
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-root">
      <div 
        className="orders-hero"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(107, 165, 223, 0.8) 0%, rgba(21, 101, 192, 0.9) 100%), url('/images/img4.jpg')`
        }}
      >
        <div className="hero-content">
          <div className="hero-text">
            <h1>Your Orders History</h1>
            <p>Track your medication orders, check delivery status, and manage your healthcare needs</p>
          </div>
          <div className="hero-image">
            <div className="hero-illustration">
              <div className="icon-container">
                <div className="feature-card">
                  <h3>Order</h3>
                  <p>Track</p>
                </div>
                <div className="feature-card">
                  <h3>Health</h3>
                  <p>Care</p>
                </div>
                <div className="feature-card">
                  <h3>Fast</h3>
                  <p>Delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="wave-shape"></div>
      </div>

      <div className="orders-container">
        <div className="orders-summary">
          <div className="summary-card total-orders">
            <div className="summary-icon">
              <div className="professional-icon orders-icon"></div>
            </div>
            <div className="summary-info">
              <h3>{filteredOrders.length}</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="summary-card active-orders">
            <div className="summary-icon">
              <div className="professional-icon delivery-icon"></div>
            </div>
            <div className="summary-info">
              <h3>{filteredOrders.filter(order => ['pending', 'processing', 'shipped', 'confirmed'].includes(order.status.toLowerCase())).length}</h3>
              <p>Active Orders</p>
            </div>
          </div>
          <div className="summary-card delivered-orders">
            <div className="summary-icon">
              <div className="professional-icon completed-icon"></div>
            </div>
            <div className="summary-info">
              <h3>{filteredOrders.filter(order => ['delivered', 'completed'].includes(order.status.toLowerCase())).length}</h3>
              <p>Completed</p>
            </div>
          </div>
        </div>
        
        {/* Filter Controls */}
        <div className="orders-filters">
          <div className="filters-row">
            <div className="filter-group">
              <label htmlFor="status-filter">Filter by Status:</label>
              <select 
                id="status-filter"
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label htmlFor="date-filter">Filter by Date:</label>
              <select 
                id="date-filter"
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last Month</option>
                <option value="3months">Last 3 Months</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label htmlFor="sort-order">Sort by:</label>
              <select 
                id="sort-order"
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                className="filter-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
            
            <button 
              onClick={clearFilters}
              className="clear-filters-btn"
              title="Clear all filters"
            >
              Clear Filters
            </button>
          </div>
          
          {(statusFilter || dateFilter) && (
            <div className="active-filters">
              <span className="active-filters-label">Active filters:</span>
              {statusFilter && (
                <span className="filter-tag">
                  Status: {statusFilter}
                  <button onClick={() => setStatusFilter('')} className="remove-filter">×</button>
                </span>
              )}
              {dateFilter && (
                <span className="filter-tag">
                  Date: {dateFilter === 'week' ? 'Last 7 Days' : 
                         dateFilter === 'month' ? 'Last Month' : 
                         dateFilter === '3months' ? 'Last 3 Months' : 
                         dateFilter === 'today' ? 'Today' : dateFilter}
                  <button onClick={() => setDateFilter('')} className="remove-filter">×</button>
                </span>
              )}
            </div>
          )}
        </div>
        
        {filteredOrders.length === 0 && orders.length > 0 ? (
          <div className="no-orders-message">
            <div className="no-orders-icon">🔍</div>
            <h2>No Orders Match Your Filters</h2>
            <p>Try adjusting your filters to see more results.</p>
            <button onClick={clearFilters} className="clear-filters-btn">Clear All Filters</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="no-orders-message">
            <div className="no-orders-icon">🛍️</div>
            <h2>No Orders Yet</h2>
            <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map(order => (
              <div key={order.order_id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.order_id}</h3>
                    <p className="order-date">{formatDate(order.order_date)}</p>
                  </div>
                  <div 
                    className="order-status"
                    style={{ backgroundColor: getStatusInfo(order.status).color }}
                  >
                    {getStatusInfo(order.status).text}
                  </div>
                </div>
                
                <div className="order-items">
                  {order.items.map(item => (
                    <div key={item.item_id} className="order-item">
                      <div className="item-info">
                        <h4>{item.product_name}</h4>
                        <p>Quantity: {item.quantity}</p>
                      </div>
                      <div className="item-price">
                        Rs. {item.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="order-footer">
                  <div className="order-total">
                    <span>Total Amount:</span>
                    <span className="total-amount">Rs. {order.total_amount}</span>
                  </div>
                  {order.status === 'delivered' && (
                    <button className="reorder-btn">Reorder</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
