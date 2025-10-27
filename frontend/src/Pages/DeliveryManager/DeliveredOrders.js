import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DeliveredOrders.css';

export default function DeliveredOrders() {
  const [deliveredOrders, setDeliveredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [todayDeliveries, setTodayDeliveries] = useState([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchDeliveredOrders();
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

  const fetchDeliveredOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the new API that includes delivery table data
      const response = await fetch('http://localhost/medigo/backend/api/getDeliveredOrders.php');
      
      if (!response.ok) {
        throw new Error('Failed to fetch delivered orders');
      }
      
      const result = await response.json();
      
      if (result.success) {
        setDeliveredOrders(result.orders || []);
        
        // Filter orders delivered today using delivery_date
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
        const todayDelivered = result.orders.filter(order => {
          if (order.delivery_date) {
            const deliveryDate = new Date(order.delivery_date).toISOString().split('T')[0];
            return deliveryDate === today;
          }
          return false;
        });
        
        setTodayDeliveries(todayDelivered);
        
        setMessage(`Loaded ${result.orders.length} delivered orders. ${todayDelivered.length} delivered today.`);
        setMessageType('success');
      } else {
        throw new Error(result.message || 'Failed to fetch delivered orders');
      }
    } catch (err) {
      console.error('Error fetching delivered orders:', err);
      setError(err.message);
      setMessage('Error fetching delivered orders: ' + err.message);
      setMessageType('error');
      setDeliveredOrders([]);
      setTodayDeliveries([]);
    } finally {
      setLoading(false);
    }
  };

  // Fixed fetchOrderDetails function
  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`http://localhost/medigo/backend/api/getOrderDetails.php?order_id=${orderId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Fix: Use result.data structure and flatten it like OrderManager does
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
        
        // Clear any previous messages when successfully opening modal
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(amount).replace('PKR', 'Rs.');
  };

  const handleBackToDashboard = () => {
    navigate('/delivery-dashboard');
  };

  // PDF Generation Function for Daily Report
  const generateDailyReport = () => {
    const today = new Date();
    const reportDate = today.toLocaleDateString();
    const reportTime = today.toLocaleString();
    
    const totalDelivered = todayDeliveries.length;
    const totalValue = todayDeliveries.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
    const totalItems = todayDeliveries.reduce((sum, order) => sum + parseInt(order.item_count || 0), 0);
    
    const printWindow = window.open('', '_blank');
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Daily Delivery Report - ${reportDate}</title>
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
            border-bottom: 3px solid #ff6b35;
            padding-bottom: 20px;
          }
          .header h1 { 
            color: #ff6b35; 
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
            color: #ff6b35; 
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
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 20px;
            background: white;
          }
          th, td { 
            border: 1px solid #ddd; 
            padding: 12px 8px; 
            text-align: left; 
            font-size: 12px;
          }
          th { 
            background-color: #ff6b35; 
            color: white; 
            font-weight: bold;
            text-transform: uppercase;
          }
          tr:nth-child(even) { 
            background-color: #f9f9f9; 
          }
          tr:hover { 
            background-color: #fff3f0; 
          }
          .order-id { 
            font-weight: bold; 
            color: #ff6b35; 
          }
          .amount { 
            font-weight: bold; 
            text-align: right;
          }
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
            .summary { break-inside: avoid; }
            table { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 Daily Delivery Report</h1>
          <p><strong>Report Date:</strong> ${reportDate}</p>
          <p><strong>Generated:</strong> ${reportTime}</p>
          <p><strong>MediGo Delivery Management System</strong></p>
        </div>
        
        <div class="summary">
          <div class="summary-item">
            <h3>${totalDelivered}</h3>
            <p>Orders Delivered</p>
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
            <h3>${totalDelivered > 0 ? formatCurrency(totalValue / totalDelivered) : formatCurrency(0)}</h3>
            <p>Avg Order Value</p>
          </div>
        </div>
        
        ${totalDelivered > 0 ? `
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Delivery Date</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${todayDeliveries.map(order => `
                <tr>
                  <td class="order-id">#${order.order_id}</td>
                  <td>
                    <div><strong>${order.customer_name}</strong></div>
                    <div style="color: #666; font-size: 11px;">${order.customer_email}</div>
                  </td>
                  <td>${order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'N/A'}</td>
                  <td style="text-align: center;">${order.item_count}</td>
                  <td class="amount">${formatCurrency(parseFloat(order.total_amount))}</td>
                  <td style="color: #28a745; font-weight: bold;">✅ Delivered</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : `
          <div class="no-data">
            <h3>No deliveries completed today</h3>
            <p>No orders were marked as delivered on ${reportDate}</p>
          </div>
        `}
        
        <div class="footer">
          <p><strong>MediGo Delivery Management System</strong></p>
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
    
    setMessage(`Daily report generated for ${totalDelivered} deliveries`);
    setMessageType('success');
  };

  if (loading) {
    return (
      <div className="delivered-orders-wrapper">
        <div className="delivered-orders-container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading delivered orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="delivered-orders-wrapper">
        <div className="delivered-orders-container">
          <div className="error-message">
            <h2>❌ Error Loading Orders</h2>
            <p>{error}</p>
            <button onClick={fetchDeliveredOrders} className="retry-btn">
              Try Again
            </button>
            <button onClick={handleBackToDashboard} className="back-btn">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="delivered-orders-wrapper">
      <div className="delivered-orders-container">
        <div className="page-header">
          <div className="header-content">
            <h1>Delivered Orders</h1>
            <p>All orders that have been successfully delivered</p>
          </div>
          <div className="header-actions">
            <button 
              className="generate-report-btn"
              onClick={generateDailyReport}
              title="Generate today's delivery report"
            >
              📋 Generate Daily Report
            </button>
          </div>
        </div>

        {/* Message Notification */}
        {message && (
          <div className={`message-notification ${messageType}`}>
            <div className="message-content">
              <span className="message-icon">
                {messageType === 'success' ? '✅' : '❌'}
              </span>
              <span className="message-text">{message}</span>
              <button 
                className="message-close"
                onClick={() => {
                  setMessage('');
                  setMessageType('');
                }}
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Summary Statistics */}
        <div className="summary-stats">
          <div className="stat-item">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <h3>{deliveredOrders.length}</h3>
              <p>Total Delivered</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">🚚</div>
            <div className="stat-info">
              <h3>{todayDeliveries.length}</h3>
              <p>Delivered Today</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>{formatCurrency(
                deliveredOrders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0)
              )}</h3>
              <p>Total Value</p>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">💵</div>
            <div className="stat-info">
              <h3>{formatCurrency(
                todayDeliveries.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0)
              )}</h3>
              <p>Today's Value</p>
            </div>
          </div>
        </div>

        {/* Orders Section */}
        <div className="orders-section">
          <div className="orders-header">
            <h2>Delivered Orders History</h2>
            <button 
              className="refresh-btn"
              onClick={fetchDeliveredOrders}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {deliveredOrders.length === 0 ? (
            <div className="no-orders">
              <div className="no-orders-icon">✅</div>
              <h3>No Delivered Orders</h3>
              <p>No orders have been marked as delivered yet.</p>
            </div>
          ) : (
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Order Date</th>
                    <th>Delivery Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Items</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveredOrders.map((order) => (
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
                        <span className={`delivery-date ${order.delivery_date ? '' : 'no-date'}`}>
                          {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'Not recorded'}
                        </span>
                      </td>
                      <td>
                        <span className="status-badge delivered">
                          ✅ Delivered
                        </span>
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
                  <p><strong>Status:</strong> <span className="status-delivered-final">✅ Delivered</span></p>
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