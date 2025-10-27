import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ViewOrders.css';

export default function ViewOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    fetchOrders();
    fetchOrderStats();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, statusFilter, searchTerm, dateFilter]);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage('');
        setMessageType('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch('http://localhost/medigo/backend/api/getOrders.php');
      
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      
      const result = await response.json();
      
      if (result.success) {
        setOrders(result.data || []);
        setFilteredOrders(result.data || []);
      } else {
        throw new Error(result.message || 'Failed to fetch orders');
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.message);
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderStats = async () => {
    try {
      const response = await fetch('http://localhost/medigo/backend/api/dashboard-status.php');
      const result = await response.json();
      
      if (result.success && result.data) {
        setStats({
          totalOrders: result.data.total_orders || 0,
          pendingOrders: result.data.pending_orders || 0,
          processingOrders: result.data.processing_orders || 0,
          completedOrders: result.data.completed_orders || 0,
          cancelledOrders: result.data.cancelled_orders || 0,
          totalRevenue: result.data.total_revenue || 0
        });
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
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
          items: result.data.items || []
        };
        
        setSelectedOrder(orderData);
        setShowModal(true);
        setMessage('');
        setMessageType('');
      } else {
        throw new Error(result.message || 'Failed to fetch order details');
      }
    } catch (err) {
      console.error('Error fetching order details:', err);
      setMessage('Error fetching order details: ' + err.message);
      setMessageType('error');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdateLoading(true);
      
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
      
      const result = await response.json();
      
      if (result.success) {
        // Update local state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.order_id === orderId 
              ? { ...order, status: newStatus }
              : order
          )
        );
        
        // Update selected order if it's currently open
        if (selectedOrder && selectedOrder.order_id === orderId) {
          setSelectedOrder(prev => ({ ...prev, status: newStatus }));
        }
        
        setMessage('Order status updated successfully!');
        setMessageType('success');
        
        // Refresh stats
        fetchOrderStats();
      } else {
        throw new Error(result.message || 'Failed to update order status');
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      setMessage('Error updating order status: ' + err.message);
      setMessageType('error');
    } finally {
      setUpdateLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter(order => 
        order.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Filter by search term (customer name, email, order ID)
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.customer_name?.toLowerCase().includes(searchLower) ||
        order.customer_email?.toLowerCase().includes(searchLower) ||
        order.order_id.toString().includes(searchTerm)
      );
    }

    // Filter by date
    if (dateFilter) {
      const today = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.created_at);
            return orderDate >= filterDate;
          });
          break;
        case 'week':
          filterDate.setDate(today.getDate() - 7);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.created_at);
            return orderDate >= filterDate;
          });
          break;
        case 'month':
          filterDate.setMonth(today.getMonth() - 1);
          filtered = filtered.filter(order => {
            const orderDate = new Date(order.created_at);
            return orderDate >= filterDate;
          });
          break;
      }
    }

    setFilteredOrders(filtered);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', className: 'order-status-pending', color: '#ff9800' },
      confirmed: { label: 'Confirmed', className: 'order-status-confirmed', color: '#2196f3' },
      processing: { label: 'Processing', className: 'order-status-processing', color: '#9c27b0' },
      delivered: { label: 'Delivered', className: 'order-status-delivered', color: '#4caf50' },
      cancelled: { label: 'Cancelled', className: 'order-status-cancelled', color: '#f44336' },
      completed: { label: 'Completed', className: 'order-status-completed', color: '#4caf50' }
    };
    
    return statusConfig[status?.toLowerCase()] || { label: status, className: 'order-status-default', color: '#666' };
  };

  const formatCurrency = (amount) => {
    return `Rs. ${parseFloat(amount || 0).toLocaleString('en-LK', { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00') return 'N/A';
    return new Date(dateString).toLocaleDateString('en-LK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleRefresh = () => {
    fetchOrders();
    fetchOrderStats();
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  // CSV Export Function
  const exportToCSV = () => {
    try {
      // Create CSV headers
      const headers = [
        'Order ID',
        'Customer Name',
        'Customer Email',
        'Order Date',
        'Status',
        'Items Count',
        'Total Amount (Rs.)',
        'Payment Status'
      ];

      // Create CSV data
      const csvData = filteredOrders.map(order => [
        order.order_id,
        order.customer_name || 'N/A',
        order.customer_email || 'N/A',
        formatDate(order.created_at),
        order.status,
        order.item_count || 0,
        parseFloat(order.total_amount || 0).toFixed(2),
        order.payment_status || 'not_paid'
      ]);

      // Combine headers and data
      const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setMessage('CSV export completed successfully!');
      setMessageType('success');
    } catch (err) {
      console.error('Error exporting CSV:', err);
      setMessage('Error exporting CSV: ' + err.message);
      setMessageType('error');
    }
  };

  // PDF Export Function - Fixed to not close tab on cancel
  const exportToPDF = () => {
    try {
      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Orders Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1976d2; padding-bottom: 20px; }
            .header h1 { color: #1976d2; margin: 0; }
            .header p { color: #666; margin: 5px 0; }
            .summary { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
            .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
            .summary-item { text-align: center; }
            .summary-item h3 { margin: 0; color: #1976d2; font-size: 1.5em; }
            .summary-item p { margin: 5px 0 0 0; color: #666; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #1976d2; color: white; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .status-badge { padding: 4px 8px; border-radius: 12px; font-size: 0.8em; font-weight: bold; color: white; }
            .status-pending { background-color: #ff9800; }
            .status-confirmed { background-color: #2196f3; }
            .status-processing { background-color: #9c27b0; }
            .status-delivered { background-color: #4caf50; }
            .status-cancelled { background-color: #f44336; }
            .status-completed { background-color: #4caf50; }
            .footer { margin-top: 30px; text-align: center; color: #666; font-size: 0.9em; border-top: 1px solid #ddd; padding-top: 20px; }
            .no-print { margin-top: 30px; text-align: center; }
            .close-btn { padding: 10px 20px; background: #1976d2; color: white; border: none; border-radius: 5px; cursor: pointer; margin: 0 10px; }
            .close-btn:hover { background: #1565c0; }
            @media print {
              .no-print { display: none; }
              body { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Orders Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString('en-LK', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
            <p>Total Orders: ${filteredOrders.length}</p>
          </div>

          <div class="summary">
            <div class="summary-grid">
              <div class="summary-item">
                <h3>${stats.totalOrders}</h3>
                <p>Total Orders</p>
              </div>
              <div class="summary-item">
                <h3>${stats.pendingOrders}</h3>
                <p>Pending Orders</p>
              </div>
              <div class="summary-item">
                <h3>${stats.completedOrders}</h3>
                <p>Completed Orders</p>
              </div>
              <div class="summary-item">
                <h3>${formatCurrency(stats.totalRevenue)}</h3>
                <p>Total Revenue</p>
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${filteredOrders.map(order => `
                <tr>
                  <td>#${order.order_id}</td>
                  <td>
                    <strong>${order.customer_name || 'N/A'}</strong><br>
                    <small>${order.customer_email || 'N/A'}</small>
                  </td>
                  <td>${formatDate(order.created_at)}</td>
                  <td>
                    <span class="status-badge status-${order.status}">
                      ${order.status?.toUpperCase() || 'UNKNOWN'}
                    </span>
                  </td>
                  <td>${order.item_count || 0} items</td>
                  <td>${formatCurrency(order.total_amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p>This report was generated by Medigo Order Management System</p>
            <p>© ${new Date().getFullYear()} Medigo. All rights reserved.</p>
          </div>

          <div class="no-print">
            <p><strong>Instructions:</strong></p>
            <p>• Click "Print Report" to print or save as PDF</p>
            <p>• Click "Close Window" when you're done</p>
            <p>• Your main dashboard will remain open</p>
            <br>
            <button onclick="window.print()" class="close-btn">🖨️ Print Report</button>
            <button onclick="window.close()" class="close-btn">❌ Close Window</button>
          </div>
        </body>
        </html>
      `;

      // Create new window with proper settings
      const printWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
      
      if (!printWindow) {
        setMessage('Pop-up blocked! Please allow pop-ups for this site and try again.');
        setMessageType('error');
        return;
      }

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Handle window load - give user choice
      printWindow.onload = function() {
        // Automatically focus the new window
        printWindow.focus();
        
        // Optional: Show print dialog immediately
        // Uncomment the next line if you want auto-print
        // setTimeout(() => printWindow.print(), 100);
      };

      setMessage('PDF report opened in new window. Use the Print Report button to print or save as PDF.');
      setMessageType('success');
    } catch (err) {
      console.error('Error exporting PDF:', err);
      setMessage('Error exporting PDF: ' + err.message);
      setMessageType('error');
    }
  };

  const exportOrders = (format) => {
    if (filteredOrders.length === 0) {
      setMessage('No orders to export. Please check your filters.');
      setMessageType('error');
      return;
    }

    if (format === 'csv') {
      exportToCSV();
    } else if (format === 'pdf') {
      exportToPDF();
    }
  };

  return (
    <div className="manage-orders-container">
      <div className="manage-orders-header">
        <h1>Order Management</h1>
        <p>Monitor and manage all customer orders from a centralized dashboard</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`error-alert ${messageType}`}>
          <span className="error-icon">
            {messageType === 'success' ? '✅' : messageType === 'error' ? '⚠️' : 'ℹ️'}
          </span>
          {message}
          <button 
            className="error-close"
            onClick={() => { setMessage(''); setMessageType(''); }}
          >
            ×
          </button>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="orders-controls">
        <div className="search-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by customer name, email, or order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>

        <div className="filter-section">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="role-filter"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="filter-section">
          <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
            className="role-filter"
          >
            <option value="">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>

        <div className="results-info">
          Total Orders: <span className="order-count">{filteredOrders.length}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="orders-actions">
        <button onClick={handleRefresh} className="action-btn refresh-btn">
          🔄 Refresh
        </button>
        <button 
          onClick={() => exportOrders('csv')} 
          className="action-btn export-btn"
          disabled={filteredOrders.length === 0}
          title={filteredOrders.length === 0 ? 'No orders to export' : 'Export as CSV'}
        >
          📄 Export CSV
        </button>
        <button 
          onClick={() => exportOrders('pdf')} 
          className="action-btn export-btn"
          disabled={filteredOrders.length === 0}
          title={filteredOrders.length === 0 ? 'No orders to export' : 'Export as PDF'}
        >
          📋 Export PDF
        </button>
      </div>

      {/* Orders Table */}
      <div className="orders-table-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading orders...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>Error: {error}</p>
            <button onClick={handleRefresh} className="retry-btn">
              Retry
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="no-orders">
            No orders found matching your criteria
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const statusConfig = getStatusBadge(order.status);
                return (
                  <tr key={order.order_id} className="order-row">
                    <td className="order-id">#{order.order_id}</td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">{order.customer_name}</div>
                        <div className="customer-email">{order.customer_email}</div>
                      </div>
                    </td>
                    <td className="order-date">{formatDate(order.created_at)}</td>
                    <td>
                      <span 
                        className="role-badge"
                        style={{ backgroundColor: statusConfig.color }}
                      >
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="order-items">{order.item_count || 0} items</td>
                    <td className="order-amount">{formatCurrency(order.total_amount)}</td>
                    <td>
                      <div className="order-actions">
                        <button 
                          onClick={() => fetchOrderDetails(order.order_id)}
                          className="action-btn view-btn"
                          title="View Details"
                        >
                          👁️
                        </button>
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.order_id, e.target.value)}
                            className="status-select"
                            disabled={updateLoading}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details - #{selectedOrder.order_id}</h2>
              <button onClick={closeModal} className="modal-close">×</button>
            </div>
            
            <div className="modal-body">
              <div className="order-detail-grid">
                <div className="detail-section">
                  <h3>Customer Information</h3>
                  <div className="detail-item">
                    <label>Name:</label>
                    <span>{selectedOrder.customer_name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{selectedOrder.customer_email}</span>
                  </div>
                  <div className="detail-item">
                    <label>Phone:</label>
                    <span>{selectedOrder.customer_phone || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Address:</label>
                    <span>{selectedOrder.customer_address || 'N/A'}</span>
                  </div>
                </div>
                
                <div className="detail-section">
                  <h3>Order Information</h3>
                  <div className="detail-item">
                    <label>Order Date:</label>
                    <span>{formatDate(selectedOrder.order_date)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Status:</label>
                    <span 
                      className="role-badge"
                      style={{ backgroundColor: getStatusBadge(selectedOrder.status).color }}
                    >
                      {getStatusBadge(selectedOrder.status).label}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Total Amount:</label>
                    <span>{formatCurrency(selectedOrder.total_amount)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Payment Status:</label>
                    <span className={`payment-status ${selectedOrder.payment_status}`}>
                      {selectedOrder.payment_status?.replace('_', ' ').toUpperCase() || 'NOT PAID'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="detail-section">
                <h3>Order Items</h3>
                <div className="order-items-list">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <div className="item-info">
                          <h4>{item.product_name || item.name || 'Unknown Product'}</h4>
                          <p>Quantity: {item.quantity} | Unit Price: {formatCurrency(item.price)}</p>
                        </div>
                        <div className="item-total">
                          {formatCurrency(item.quantity * item.price)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No items found for this order.</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button onClick={closeModal} className="btn-secondary">
                Close
              </button>
              {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                <div className="modal-status-update">
                  <label>Update Status:</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => updateOrderStatus(selectedOrder.order_id, e.target.value)}
                    disabled={updateLoading}
                    className="modal-status-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}