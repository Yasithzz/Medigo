import React, { useState, useEffect } from 'react';
import './OrderManagerShowOrders.css';

export default function OrderManagerShowOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    fetchOrders();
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

  const fetchOrders = async (status = '') => {
    try {
      const url = status 
        ? `http://localhost/medigo/backend/api/getOrders.php?status=${encodeURIComponent(status)}`
        : 'http://localhost/medigo/backend/api/getOrders.php';
        
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      const result = await response.json();
      
      if (result.success) {
        setOrders(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch orders');
      }
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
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
        // Flatten the response structure to match the component expectations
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
    // Find the order to check if it's already delivered
    const order = orders.find(o => o.order_id === orderId);
    if (order && order.status === 'delivered') {
      setMessage('Cannot change status of delivered orders. Orders marked as delivered are final.');
      setMessageType('error');
      return;
    }

    // Show confirmation dialog
    setConfirmAction({
      orderId,
      newStatus,
      message: `Are you sure you want to change this order status to ${newStatus}?`
    });
    setShowConfirm(true);
  };

  const handleConfirmStatusUpdate = async () => {
    if (!confirmAction) return;
    
    const { orderId, newStatus } = confirmAction;
    setShowConfirm(false);
    setConfirmAction(null);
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
        fetchOrders(statusFilter); // Refresh the orders list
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

  const handleCancelConfirm = () => {
    setShowConfirm(false);
    setConfirmAction(null);
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setLoading(true);
    fetchOrders(status);
  };

  // Function to handle status change attempt for delivered orders
  const handleStatusChange = (orderId, newStatus, currentStatus) => {
    if (currentStatus === 'delivered') {
      setMessage('Cannot change status of delivered orders. Orders marked as delivered are final.');
      setMessageType('error');
      return;
    }
    updateOrderStatus(orderId, newStatus);
  };

  // Format currency function
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(amount).replace('PKR', 'Rs.');
  };

  // Get status badge styling
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: '#007bff', bg: '#cce5ff', label: 'Pending' },
      confirmed: { color: '#17a2b8', bg: '#d1ecf1', label: 'Confirmed' },
      processing: { color: '#ffc107', bg: '#fff3cd', label: 'Processing' },
      delivered: { color: '#28a745', bg: '#d4edda', label: 'Delivered' },
      cancelled: { color: '#dc3545', bg: '#f8d7da', label: 'Cancelled' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return config;
  };

  // PDF Generation Function for Daily Order Status Report
  const generateDailyReport = () => {
    const today = new Date();
    const reportDate = today.toLocaleDateString();
    const reportTime = today.toLocaleString();
    
    // Calculate statistics
    const totalOrders = orders.length;
    const totalValue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
    const totalItems = orders.reduce((sum, order) => sum + parseInt(order.item_count || 0), 0);
    
    // Group orders by status
    const statusGroups = {
      pending: orders.filter(o => o.status === 'pending'),
      confirmed: orders.filter(o => o.status === 'confirmed'),
      processing: orders.filter(o => o.status === 'processing'),
      delivered: orders.filter(o => o.status === 'delivered'),
      cancelled: orders.filter(o => o.status === 'cancelled')
    };

    const printWindow = window.open('', '_blank');
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Daily Order Status Report - ${reportDate}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            color: #333;
            line-height: 1.6;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px; 
            border-bottom: 3px solid #3498db;
            padding-bottom: 20px;
          }
          .header h1 { 
            color: #3498db; 
            margin: 0;
            font-size: 28px;
          }
          .header p { 
            margin: 5px 0; 
            color: #666;
            font-size: 14px;
          }
          .summary { 
            display: flex; 
            justify-content: space-around; 
            margin: 30px 0; 
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
          }
          .summary-item { 
            text-align: center; 
            padding: 15px;
            background: white;
            border-radius: 6px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            min-width: 120px;
          }
          .summary-item h3 { 
            color: #3498db; 
            margin: 0; 
            font-size: 24px;
          }
          .summary-item p { 
            margin: 5px 0 0 0; 
            color: #666;
            font-size: 12px;
            text-transform: uppercase;
            font-weight: bold;
          }
          .status-breakdown {
            margin: 30px 0;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
          }
          .status-breakdown h2 {
            color: #2c3e50;
            margin: 0 0 20px 0;
            font-size: 20px;
            text-align: center;
          }
          .status-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 30px;
          }
          .status-card {
            background: white;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .status-card.pending { border-left-color: #007bff; }
          .status-card.confirmed { border-left-color: #17a2b8; }
          .status-card.processing { border-left-color: #ffc107; }
          .status-card.delivered { border-left-color: #28a745; }
          .status-card.cancelled { border-left-color: #dc3545; }
          .status-card h4 {
            margin: 0 0 10px 0;
            text-transform: uppercase;
            font-size: 14px;
            font-weight: bold;
          }
          .status-card .count {
            font-size: 24px;
            font-weight: bold;
            margin: 0;
          }
          .status-card .value {
            font-size: 12px;
            color: #666;
            margin: 5px 0 0 0;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 20px;
            background: white;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 10px 8px; 
            text-align: left; 
            font-size: 11px;
          }
          th { 
            background-color: #3498db; 
            color: white; 
            font-weight: bold;
            text-transform: uppercase;
          }
          tr:nth-child(even) { 
            background-color: #f9f9f9; 
          }
          tr:hover { 
            background-color: #f0f8ff; 
          }
          .order-id { 
            font-weight: bold; 
            color: #3498db; 
          }
          .amount { 
            font-weight: bold; 
            text-align: right;
          }
          .status-badge {
            padding: 3px 8px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
          }
          .status-pending { background: #cce5ff; color: #004085; }
          .status-confirmed { background: #d1ecf1; color: #0c5460; }
          .status-processing { background: #fff3cd; color: #856404; }
          .status-delivered { background: #d4edda; color: #155724; }
          .status-cancelled { background: #f8d7da; color: #721c24; }
          .footer { 
            margin-top: 40px; 
            text-align: center; 
            color: #666; 
            font-size: 12px;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .no-data {
            text-align: center;
            padding: 40px;
            color: #666;
            font-style: italic;
          }
          @media print {
            body { margin: 0; }
            .summary, .status-breakdown { break-inside: avoid; }
            table { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 Daily Order Status Report</h1>
          <p><strong>Report Date:</strong> ${reportDate}</p>
          <p><strong>Generated:</strong> ${reportTime}</p>
          <p><strong>MediGo Order Management System</strong></p>
        </div>
        
        <div class="summary">
          <div class="summary-item">
            <h3>${totalOrders}</h3>
            <p>Total Orders</p>
          </div>
          <div class="summary-item">
            <h3>${formatCurrency(totalValue)}</h3>
            <p>Total Value</p>
          </div>
          <div class="summary-item">
            <h3>${totalItems}</h3>
            <p>Total Items</p>
          </div>
          <div class="summary-item">
            <h3>${totalOrders > 0 ? formatCurrency(totalValue / totalOrders) : formatCurrency(0)}</h3>
            <p>Avg Order Value</p>
          </div>
        </div>

        <div class="status-breakdown">
          <h2>Order Status Breakdown</h2>
          <div class="status-grid">
            <div class="status-card pending">
              <h4>Pending Orders</h4>
              <p class="count">${statusGroups.pending.length}</p>
              <p class="value">${formatCurrency(statusGroups.pending.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0))}</p>
            </div>
            <div class="status-card confirmed">
              <h4>Confirmed Orders</h4>
              <p class="count">${statusGroups.confirmed.length}</p>
              <p class="value">${formatCurrency(statusGroups.confirmed.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0))}</p>
            </div>
            <div class="status-card processing">
              <h4>Processing Orders</h4>
              <p class="count">${statusGroups.processing.length}</p>
              <p class="value">${formatCurrency(statusGroups.processing.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0))}</p>
            </div>
            <div class="status-card delivered">
              <h4>Delivered Orders</h4>
              <p class="count">${statusGroups.delivered.length}</p>
              <p class="value">${formatCurrency(statusGroups.delivered.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0))}</p>
            </div>
            <div class="status-card cancelled">
              <h4>Cancelled Orders</h4>
              <p class="count">${statusGroups.cancelled.length}</p>
              <p class="value">${formatCurrency(statusGroups.cancelled.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0))}</p>
            </div>
          </div>
        </div>
        
        ${totalOrders > 0 ? `
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(order => {
                const statusConfig = getStatusBadge(order.status);
                return `
                  <tr>
                    <td class="order-id">#${order.order_id}</td>
                    <td>
                      <div><strong>${order.customer_name}</strong></div>
                      <div style="color: #666; font-size: 10px;">${order.customer_email}</div>
                    </td>
                    <td>${order.order_date && order.order_date !== '0000-00-00' ? new Date(order.order_date).toLocaleDateString() : new Date(order.created_at).toLocaleDateString()}</td>
                    <td><span class="status-badge status-${order.status}">${statusConfig.label}</span></td>
                    <td style="text-align: center;">${order.item_count}</td>
                    <td class="amount">${formatCurrency(parseFloat(order.total_amount))}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        ` : `
          <div class="no-data">
            <h3>No orders found</h3>
            <p>No orders available for ${reportDate}</p>
          </div>
        `}
        
        <div class="footer">
          <p><strong>MediGo Order Management System</strong></p>
          <p>This report was automatically generated on ${reportTime}</p>
          <p>For questions or support, contact your system administrator</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Auto print after content loads
    printWindow.onload = function() {
      printWindow.print();
    };
    
    setMessage(`Daily order status report generated for ${totalOrders} orders`);
    setMessageType('success');
  };

  if (loading) {
    return (
      <div className="ordermanager-page-wrapper">
        <div className="ordermanager-page-container">
          <h1>Orders</h1>
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ordermanager-page-wrapper">
        <div className="ordermanager-page-container">
          <h1>Orders</h1>
          <p className="error-message">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ordermanager-page-wrapper">
      <div className="ordermanager-page-container">
        <div className="page-header">
          <div className="header-content">
            <h1>Orders Management</h1>
            <p>Manage and track all customer orders</p>
          </div>
          <div className="header-actions">
            <button 
              className="generate-report-btn"
              onClick={generateDailyReport}
              title="Generate daily order status report"
            >
              📊 Generate Daily Report
            </button>
          </div>
        </div>
        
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
        
        {/* Status Filter */}
        <div className="filters-section">
          <div className="filter-controls">
            <div className="filter-group">
              <label htmlFor="status-filter">
                Filter by Status:
              </label>
              <select 
                id="status-filter"
                value={statusFilter} 
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <option value="">All Orders</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <button 
              onClick={() => handleStatusFilterChange('')}
              title="Clear all filters and show all orders"
            >
              Clear Filter
            </button>
            {statusFilter && (
              <div className="status-badge active">
                Showing: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Orders
              </div>
            )}
          </div>
        </div>

        <div className="orders-list">
          {orders.length === 0 ? (
            <p>No orders found.</p>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Order Date</th>
                  <th>Status</th>
                  <th>Total Amount</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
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
                      {order.status === 'delivered' ? (
                        // Show read-only status for delivered orders
                        <div className="status-readonly delivered">
                          <span className="status-icon">✅</span>
                          <span className="status-text">Delivered</span>
                          <span className="status-final">(Final)</span>
                        </div>
                      ) : (
                        // Show editable dropdown for non-delivered orders
                        <select 
                          className="status-select"
                          value={order.status} 
                          onChange={(e) => handleStatusChange(order.order_id, e.target.value, order.status)}
                          disabled={updating}
                          style={{ 
                            backgroundColor: order.status === 'cancelled' ? '#f8d7da' : 
                                           order.status === 'processing' ? '#fff3cd' : 
                                           order.status === 'confirmed' ? '#d1ecf1' :  '#cce5ff'
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      )}
                    </td>
                    <td className="order-amount">Rs. {parseFloat(order.total_amount).toFixed(2)}</td>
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
          )}
        </div>

        {/* Order Details Modal */}
        {showModal && selectedOrder && (
          <div className="modal-overlay" onClick={(e) => {
            // Close modal when clicking on overlay (outside modal content)
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}>
            <div className="modal-content">
              <div className="modal-header">
                <h2>Order Details - #{selectedOrder.order_id}</h2>
                <button 
                  className="btn-cancel-modal"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
              
              <div className="modal-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {selectedOrder.customer_name || 'N/A'}</p>
                <p><strong>Email:</strong> {selectedOrder.customer_email || 'N/A'}</p>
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
                <p><strong>Status:</strong> 
                  {selectedOrder.status === 'delivered' ? (
                    <span className="status-delivered-final">
                      ✅ Delivered (Final)
                    </span>
                  ) : (
                    <span className={`status-${selectedOrder.status}`}>
                      {selectedOrder.status || 'N/A'}
                    </span>
                  )}
                </p>
                <p><strong>Total Amount:</strong> Rs. {
                  selectedOrder.total_amount 
                    ? parseFloat(selectedOrder.total_amount).toFixed(2)
                    : '0.00'
                }</p>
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
                          <td>{item.product_name || item.trade_name || 'Unknown Product'}</td>
                          <td style={{ textAlign: 'center' }}>{item.quantity || 0}</td>
                          <td style={{ textAlign: 'right' }}>Rs. {
                            item.price ? parseFloat(item.price).toFixed(2) : '0.00'
                          }</td>
                          <td style={{ textAlign: 'right' }}>Rs. {
                            item.total 
                              ? parseFloat(item.total).toFixed(2)
                              : item.price && item.quantity
                                ? (parseFloat(item.price) * parseInt(item.quantity)).toFixed(2)
                                : '0.00'
                          }</td>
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
        )}

        {/* Custom Confirmation Dialog */}
        {showConfirm && confirmAction && (
          <div className="modal-overlay">
            <div className="confirm-dialog">
              <div className="confirm-header">
                <h3>Confirm Status Change</h3>
              </div>
              <div className="confirm-body">
                <p>{confirmAction.message}</p>
              </div>
              <div className="confirm-actions">
                <button 
                  className="btn-cancel"
                  onClick={handleCancelConfirm}
                >
                  Cancel
                </button>
                <button 
                  className="btn-confirm"
                  onClick={handleConfirmStatusUpdate}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}