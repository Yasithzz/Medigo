import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DeliverymanagerHome.css';

export default function DeliverymanagerHome() {
  const [stats, setStats] = useState({
    totalProcessingOrders: 0,
    totalRevenue: 0,
    pendingDeliveries: 0,
    completedToday: 0
  });
  const [processingOrders, setProcessingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
    fetchProcessingOrders();
  }, []);

  // Auto-hide messages after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Fetch processing orders count and stats
      const processingResponse = await fetch('http://localhost/medigo/backend/api/getOrders.php?status=processing');
      
      if (!processingResponse.ok) {
        throw new Error(`HTTP error! status: ${processingResponse.status}`);
      }
      
      const processingResult = await processingResponse.json();
      
      // Fetch today's delivered count
      const deliveredTodayResponse = await fetch('http://localhost/medigo/backend/api/getTodayDeliveredCount.php');
      let completedToday = 0;
      
      if (deliveredTodayResponse.ok) {
        const deliveredTodayResult = await deliveredTodayResponse.json();
        if (deliveredTodayResult.success) {
          completedToday = deliveredTodayResult.count;
        }
      }
      
      if (processingResult.success) {
        const orders = processingResult.data || [];
        const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
        
        setStats({
          totalProcessingOrders: orders.length,
          totalRevenue: totalRevenue,
          pendingDeliveries: orders.length,
          completedToday: completedToday
        });
      } else {
        throw new Error(processingResult.message || 'Failed to fetch stats');
      }
      setLoading(false);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const fetchProcessingOrders = async () => {
    try {
      setOrdersLoading(true);
      
      // Fetch only processing orders for delivery manager
      const response = await fetch('http://localhost/medigo/backend/api/getOrders.php?status=processing');
      
      if (!response.ok) {
        throw new Error('Failed to fetch processing orders');
      }
      
      const result = await response.json();
      
      if (result.success) {
        setProcessingOrders(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to fetch processing orders');
      }
      setOrdersLoading(false);
    } catch (err) {
      console.error('Orders error:', err);
      setError(err.message);
      setOrdersLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`http://localhost/medigo/backend/api/getOrderDetails.php?order_id=${orderId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }
      const result = await response.json();
      
      if (result.success) {
        const orderData = {
          order_id: result.data.order.order_id,
          customer_name: result.data.order.customer_name,
          customer_email: result.data.order.customer_email,
          customer_address: result.data.order.customer_address,
          customer_phone: result.data.order.customer_phone,
          order_date: result.data.order.order_date,
          status: result.data.order.status,
          total_amount: result.data.order.total_amount,
          created_at: result.data.order.created_at,
          payment_status: result.data.payment?.payment_status || 'not_paid',
          payment_date: result.data.payment?.payment_date || null,
          items: result.data.items
        };
        
        setSelectedOrder(orderData);
        setShowModal(true);
      } else {
        throw new Error(result.message || 'Failed to fetch order details');
      }
    } catch (err) {
      setMessage('Error fetching order details: ' + err.message);
      setMessageType('error');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdating(true);
    try {
      const response = await fetch('http://localhost/medigo/backend/api/updateOrderStatus.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          status: newStatus
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      const result = await response.json();
      
      if (result.success) {
        setMessage(`Order status updated to ${newStatus} successfully! Customer has been notified.`);
        setMessageType('success');
        
        // Refresh data - this will update the "Completed Today" counter
        fetchProcessingOrders();
        fetchDashboardStats();
        
        // Update modal data if open
        if (showModal && selectedOrder && selectedOrder.order_id === orderId) {
          setSelectedOrder({...selectedOrder, status: newStatus});
        }
      } else {
        throw new Error(result.message || 'Failed to update order status');
      }
    } catch (err) {
      setMessage('Error updating order status: ' + err.message);
      setMessageType('error');
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(amount).replace('PKR', 'Rs.');
  };

  const getStatusColor = (status) => {
    const statusColors = {
      'processing': '#fff3cd',
      'shipped': '#d1ecf1',
      'delivered': '#d4edda',
      'completed': '#d4edda'
    };
    return statusColors[status] || '#f8f9fa';
  };

  // Navigation function for delivered orders - FIXED PATH
  const handleViewDeliveredOrders = () => {
    navigate('/delivery-dashboard/delivered-orders');
  };

  if (loading) {
    return (
      <div className="delivery-manager-page-wrapper">
        <div className="delivery-manager-page-container">
          <div className="loading-state">Loading delivery dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="delivery-manager-page-wrapper">
        <div className="delivery-manager-page-container">
          <div className="error-state">Error: {error}</div>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="delivery-manager-page-wrapper">
      <div className="delivery-manager-page-container">
        <h1>Delivery Management Dashboard</h1>
        <p>Manage orders ready for delivery and track your delivery progress</p>

        {/* Message Display */}
        {message && (
          <div className={`message-notification ${messageType}`}>
            <div className="message-content">
              <span className="message-icon">
                {messageType === 'success' ? '✅' : '❌'}
              </span>
              <span className="message-text">{message}</span>
              <button 
                className="message-close"
                onClick={() => { setMessage(''); setMessageType(''); }}
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="delivery-stats-grid">
          <div className="stat-card processing">
            <div className="stat-icon">🚚</div>
            <div className="stat-content">
              <h3>{stats.totalProcessingOrders}</h3>
              <p>Ready for Delivery</p>
            </div>
          </div>

          <div className="stat-card revenue">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>{formatCurrency(stats.totalRevenue)}</h3>
              <p>Total Value</p>
            </div>
          </div>

          <div className="stat-card pending">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>{stats.pendingDeliveries}</h3>
              <p>Pending Deliveries</p>
            </div>
          </div>

          <div className="stat-card completed clickable" onClick={handleViewDeliveredOrders}>
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.completedToday}</h3>
              <p>Completed Today</p>
              <button 
                className="view-delivered-btn"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent event bubbling
                  handleViewDeliveredOrders();
                }}
              >
                View All Delivered Orders →
              </button>
            </div>
          </div>
        </div>

        {/* Processing Orders List */}
        <div className="orders-section">
          <div className="orders-header">
            <h2>Orders Ready for Delivery</h2>
            <p>Only showing orders with 'processing' status ready for delivery</p>
            <button 
              className="refresh-btn"
              onClick={() => {
                fetchProcessingOrders();
                fetchDashboardStats(); // Also refresh stats when manually refreshing
              }}
              disabled={ordersLoading}
            >
              {ordersLoading ? 'Refreshing...' : 'Refresh Orders'}
            </button>
          </div>

          {ordersLoading ? (
            <div className="loading-orders">Loading orders...</div>
          ) : processingOrders.length === 0 ? (
            <div className="no-orders">
              <div className="no-orders-icon">📦</div>
              <h3>No Orders Ready for Delivery</h3>
              <p>There are currently no orders with 'processing' status ready for delivery.</p>
            </div>
          ) : (
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Order Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Items</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {processingOrders.map((order) => (
                    <tr key={order.order_id}>
                      <td className="order-id">#{order.order_id}</td>
                      <td>
                        <div className="customer-info">
                          <div className="customer-name">{order.customer_name}</div>
                          <div className="customer-email">{order.customer_email}</div>
                        </div>
                      </td>
                      <td>{order.order_date && order.order_date !== '0000-00-00' ? new Date(order.order_date).toLocaleDateString() : new Date(order.created_at).toLocaleDateString()}</td>
                      <td>
                        <select 
                          className="status-select"
                          value={order.status} 
                          onChange={(e) => updateOrderStatus(order.order_id, e.target.value)}
                          disabled={updating}
                          style={{ backgroundColor: getStatusColor(order.status) }}
                        >
                          <option value="processing">Processing</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="order-amount">{formatCurrency(parseFloat(order.total_amount))}</td>
                      <td><span className="item-count">{order.item_count} items</span></td>
                      <td>
                        <button 
                          className="view-order-btn"
                          onClick={() => fetchOrderDetails(order.order_id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Order Details Modal */}
        {showModal && selectedOrder && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Order Details - #{selectedOrder.order_id}</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>
              
              <div className="modal-body">
                <div className="modal-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer_phone || 'N/A'}</p>
                  <p><strong>Address:</strong> {selectedOrder.customer_address || 'N/A'}</p>
                </div>
                
                <div className="modal-section">
                  <h3>Order Information</h3>
                  <p><strong>Order Date:</strong> {
                    selectedOrder.order_date && selectedOrder.order_date !== '0000-00-00' 
                      ? new Date(selectedOrder.order_date).toLocaleString()
                      : selectedOrder.created_at 
                        ? new Date(selectedOrder.created_at).toLocaleString()
                        : 'N/A'
                  }</p>
                  <p><strong>Status:</strong> {selectedOrder.status || 'N/A'}</p>
                  <p><strong>Total Amount:</strong> {formatCurrency(
                    selectedOrder.total_amount 
                      ? parseFloat(selectedOrder.total_amount)
                      : 0
                  )}</p>
                  <p><strong>Payment Status:</strong> 
                    <span className={`payment-status ${selectedOrder.payment_status}`}>
                      {selectedOrder.payment_status === 'paid' ? 'Paid' : 
                       selectedOrder.payment_status === 'pending' ? 'Pending' :
                       selectedOrder.payment_status === 'failed' ? 'Failed' :
                       selectedOrder.payment_status === 'refunded' ? 'Refunded' : 'Not Paid'}
                    </span>
                  </p>
                  {selectedOrder.payment_status === 'paid' && selectedOrder.payment_date && (
                    <p><strong>Payment Date:</strong> {new Date(selectedOrder.payment_date).toLocaleString()}</p>
                  )}
                </div>
                
                <div className="modal-section">
                  <h3>Order Items</h3>
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    <table className="modal-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Price</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.items.map((item, index) => (
                          <tr key={index}>
                            <td>{item.product_name}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCurrency(parseFloat(item.price))}</td>
                            <td>{formatCurrency(parseFloat(item.quantity) * parseFloat(item.price))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p>No items found for this order.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}