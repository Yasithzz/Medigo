import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './OrderHome.css';
import './OrderManagerShowOrders.css';

export default function OrderHome() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    completedOrders: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Try the simple dashboard API first
      console.log('Trying simple dashboard API...');
      const response = await fetch('http://localhost/medigo/backend/api/simple-dashboard.php');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Dashboard result:', result);
      
      if (result.success) {
        setStats({
          totalOrders: result.data.total_orders || 0,
          pendingOrders: result.data.pending_orders || 0,
          processingOrders: result.data.processing_orders || 0,
          completedOrders: result.data.completed_orders || 0,
          revenue: result.data.total_revenue || 0
        });
      } else {
        throw new Error(result.message || 'Failed to fetch data');
      }
      setLoading(false);
    } catch (err) {
      console.error('Dashboard error:', err);
      
      // Fallback: try database test
      try {
        console.log('Trying database test...');
        const dbResponse = await fetch('http://localhost/medigo/backend/api/test-db.php');
        const dbResult = await dbResponse.json();
        console.log('Database test result:', dbResult);
        
        if (dbResult.success) {
          // Use database test data as fallback
          setStats({
            totalOrders: dbResult.data.order_count || 0,
            pendingOrders: 0,
            processingOrders: 0,
            completedOrders: 0,
            revenue: 0
          });
          setError('Dashboard API failed, showing basic data from database test');
        } else {
          throw new Error('Database test failed: ' + dbResult.message);
        }
      } catch (dbErr) {
        console.error('Database test error:', dbErr);
        setError(`API Error: ${err.message}. Database Error: ${dbErr.message}`);
      }
      
      setLoading(false);
    }
  };

  const handleViewOrders = (status = '') => {
    navigate('/order-dashboard/orders', { state: { filterStatus: status } });
  };

  // UPDATED: Function to handle Generate Reports navigation
  const handleGenerateReports = () => {
    navigate('/order-dashboard/orders');
  };

  if (loading) {
    return (
      <div className="ordermanager-page-wrapper">
        <div className="ordermanager-page-container">
          <div className="loading-state">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ordermanager-page-wrapper">
        <div className="ordermanager-page-container">
          <div className="error-state">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="ordermanager-page-wrapper">
      <div className="ordermanager-page-container">
        <h1>Order Management Dashboard</h1>
        <p>Welcome to your order management control center</p>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card total" onClick={() => handleViewOrders()}>
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.totalOrders}</h3>
              <p>Total Orders</p>
              <span className="stat-period">All Time</span>
            </div>
          </div>

          <div className="stat-card pending" onClick={() => handleViewOrders('pending')}>
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{stats.pendingOrders}</h3>
              <p>Pending Orders</p>
              <span className="stat-period">Need Attention</span>
            </div>
          </div>

          <div className="stat-card processing" onClick={() => handleViewOrders('processing')}>
            <div className="stat-icon">🔄</div>
            <div className="stat-content">
              <h3>{stats.processingOrders}</h3>
              <p>Processing</p>
              <span className="stat-period">In Progress</span>
            </div>
          </div>

          <div className="stat-card completed" onClick={() => handleViewOrders('completed')}>
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.completedOrders}</h3>
              <p>Completed</p>
              <span className="stat-period">Successfully Delivered</span>
            </div>
          </div>
        </div>

        {/* Revenue Section */}
        <div className="ordermanager-revenue-section">
          <div className="ordermanager-revenue-icon">💎</div>
          <h2 className="ordermanager-revenue-title">Total Revenue</h2>
          <div className="ordermanager-revenue-amount">Rs. {stats.revenue.toLocaleString()}</div>
          <div className="ordermanager-revenue-subtitle">Total value of all orders</div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-section">
          <div className="quick-actions-header">
            <h2>Quick Actions</h2>
            <p>Frequently used order management tools</p>
          </div>
          <div className="quick-actions-grid">
            <div className="quick-action-card" onClick={() => handleViewOrders('pending')}>
              <div className="quick-action-icon pending-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                </svg>
              </div>
              <h3>View Pending Orders</h3>
              <p>Check and process new orders</p>
              <span className="action-arrow">→</span>
            </div>
            
            {/* UPDATED: Generate Reports card now navigates to OrderManagerShowOrders */}
            <div className="quick-action-card" onClick={handleGenerateReports}>
              <div className="quick-action-icon reports-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Generate Reports</h3>
              <p>View order analytics and data</p>
              <span className="action-arrow">→</span>
            </div>
            
            <div className="quick-action-card" onClick={() => navigate('/order-dashboard/notifications')}>
              <div className="quick-action-icon notifications-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" fill="currentColor"/>
                </svg>
              </div>
              <h3>Check Notifications</h3>
              <p>View system alerts and updates</p>
              <span className="action-arrow">→</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}