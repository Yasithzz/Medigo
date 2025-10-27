import React, { useState, useEffect } from 'react';
import './InventoryHome.css';

export default function InventoryHome() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch products data
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageProducts.php');
      const data = await response.json();
      
      // Fetch recent activities from stock alerts
      const alertsResponse = await fetch('http://localhost/medigo/backend/api/OrderManager/stockAlerts.php?status=all&limit=10');
      const alertsData = await alertsResponse.json();
      
      if (data.status === 'success' && data.products) {
        const products = data.products;
        const totalProducts = products.length;
        const lowStock = products.filter(p => p.stock_quantity <= p.minimum_quantity && p.stock_quantity > 0).length;
        const outOfStock = products.filter(p => p.stock_quantity === 0).length;
        const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock_quantity), 0);
        
        // Process recent activities from alerts and products
        let recentActivities = [];
        
        // Add stock alerts as activities
        if (alertsData.success && alertsData.alerts) {
          const alertActivities = alertsData.alerts.slice(0, 5).map(alert => ({
            id: `alert_${alert.alert_id}`,
            action: alert.alert_type === 'OUT_OF_STOCK' ? 'Out of Stock Alert' : 'Low Stock Alert',
            item: alert.product_name,
            time: getTimeAgo(alert.created_at),
            type: 'alert'
          }));
          recentActivities = [...recentActivities, ...alertActivities];
        }
        
        // Add recent product updates (products with recent stock changes)
        const recentProducts = products
          .filter(p => p.updated_at)
          .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
          .slice(0, 3)
          .map(product => ({
            id: `product_${product.product_id}`,
            action: product.stock_quantity === 0 ? 'Stock Depleted' : 
                    product.stock_quantity <= product.minimum_quantity ? 'Stock Low' : 'Stock Updated',
            item: product.name,
            time: getTimeAgo(product.updated_at),
            type: product.stock_quantity === 0 ? 'alert' : 
                  product.stock_quantity <= product.minimum_quantity ? 'alert' : 'update'
          }));
        
        recentActivities = [...recentActivities, ...recentProducts];
        
        // Sort by most recent and limit to 8 items
        recentActivities = recentActivities
          .sort((a, b) => {
            // Simple time sorting based on time strings
            const timeA = parseTimeAgo(a.time);
            const timeB = parseTimeAgo(b.time);
            return timeA - timeB;
          })
          .slice(0, 8);
        
        // If no real activities, show some default message
        if (recentActivities.length === 0) {
          recentActivities = [
            {
              id: 'default_1',
              action: 'System Initialized',
              item: 'Inventory Management',
              time: 'Just now',
              type: 'update'
            }
          ];
        }
        
        setStats({
          totalProducts,
          lowStock,
          outOfStock,
          totalValue,
          recentActivities
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set default data if API fails
      setStats({
        totalProducts: 0,
        lowStock: 0,
        outOfStock: 0,
        totalValue: 0,
        recentActivities: [
          {
            id: 'error_1',
            action: 'Failed to load data',
            item: 'Please refresh the page',
            time: 'Just now',
            type: 'alert'
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper function to convert database timestamp to "time ago" format
  const getTimeAgo = (timestamp) => {
    if (!timestamp) return 'Unknown time';
    
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return past.toLocaleDateString();
  };

  // Helper function to parse time ago strings for sorting
  const parseTimeAgo = (timeStr) => {
    if (timeStr === 'Just now') return 0;
    if (timeStr.includes('minute')) return parseInt(timeStr) || 1;
    if (timeStr.includes('hour')) return (parseInt(timeStr) || 1) * 60;
    if (timeStr.includes('day')) return (parseInt(timeStr) || 1) * 60 * 24;
    return 999999; // Old entries
  };

  const formatCurrency = (amount) => {
  // Format number with Indian locale but without currency symbol
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
  
  // Return with Rs. prefix instead of ₹ symbol
  return `Rs.${formattedNumber}`;
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'update':
        return (
          <svg className="activity-icon update" viewBox="0 0 24 24" fill="none">
            <path d="M1 4V10H7M23 20V14H17M20.49 9A9 9 0 005.64 5.64L1 10M3.51 15A9 9 0 0018.36 18.36L23 14" 
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'alert':
        return (
          <svg className="activity-icon alert" viewBox="0 0 24 24" fill="none">
            <path d="M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" 
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="17" r="1" fill="currentColor"/>
          </svg>
        );
      case 'add':
        return (
          <svg className="activity-icon add" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'restock':
        return (
          <svg className="activity-icon restock" viewBox="0 0 24 24" fill="none">
            <polyline points="23 4 23 10 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M20.49 15A9 9 0 115.64 5.64L23 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      default:
        return (
          <svg className="activity-icon update" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
    }
  };

  // Add navigation handlers for quick actions
  const handleManageProduct = () => {
    window.location.href = '/inventory-dashboard/stock';
  };

  const handleViewAlerts = () => {
    window.location.href = '/inventory-dashboard/alerts';
  };

  const handleGenerateReport = () => {
    window.location.href = '/inventory-dashboard/reports';
  };

  const handleViewAllActivities = () => {
    window.location.href = '/inventory-dashboard/alerts';
  };

  if (loading) {
    return (
      <div className="inventory-home">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-home">
      <div className="inventory-header">
        <div className="header-content">
          <h1>Inventory Dashboard</h1>
          <p>Monitor your stock levels, track activities, and manage inventory efficiently</p>
        </div>
        <div className="header-actions">
          <button className="refresh-btn" onClick={fetchDashboardData}>
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M1 4V10H7M23 20V14H17M20.49 9A9 9 0 005.64 5.64L1 10M3.51 15A9 9 0 0018.36 18.36L23 14" 
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card total-products">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M20 7H4C2.9 7 2 7.9 2 9V20C2 21.1 2.9 22 4 22H20C21.1 22 22 21.1 22 20V9C22 7.9 21.1 7 20 7Z" 
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 21V5A2 2 0 0014 3H10A2 2 0 008 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Products</h3>
            <div className="stat-number">{stats.totalProducts}</div>
            <div className="stat-subtitle">Active inventory items</div>
          </div>
        </div>

        <div className="stat-card low-stock">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" 
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="17" r="1" fill="currentColor"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Low Stock</h3>
            <div className="stat-number">{stats.lowStock}</div>
            <div className="stat-subtitle">Items need restocking</div>
          </div>
        </div>

        <div className="stat-card out-of-stock">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Out of Stock</h3>
            <div className="stat-number">{stats.outOfStock}</div>
            <div className="stat-subtitle">Items unavailable</div>
          </div>
        </div>

        <div className="stat-card total-value">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M17 5H9.5A3.5 3.5 0 006 8.5V8.5A3.5 3.5 0 009.5 12H14.5A3.5 3.5 0 0118 15.5V15.5A3.5 3.5 0 0014.5 19H6" 
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Value</h3>
            <div className="stat-number">{formatCurrency(stats.totalValue)}</div>
            <div className="stat-subtitle">Current inventory worth</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-activities">
          <div className="section-header">
            <h2>Recent Activities</h2>
            <button className="view-all-btn" onClick={handleViewAllActivities}>View All</button>
          </div>
          <div className="activities-list">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map(activity => (
                <div key={activity.id} className="activity-item">
                  {getActivityIcon(activity.type)}
                  <div className="activity-content">
                    <div className="activity-action">{activity.action}</div>
                    <div className="activity-item-name">{activity.item}</div>
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              ))
            ) : (
              <div className="no-activities">
                <p>No recent activities</p>
              </div>
            )}
          </div>
        </div>

        <div className="quick-actions">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="actions-grid">
            <button className="action-btn manage-product" onClick={handleManageProduct}>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M20 7H4C2.9 7 2 7.9 2 9V20C2 21.1 2.9 22 4 22H20C21.1 22 22 21.1 22 20V9C22 7.9 21.1 7 20 7Z" 
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 21V5A2 2 0 0014 3H10A2 2 0 008 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="1" fill="currentColor"/>
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor" opacity="0.7"/>
              </svg>
              <span>Manage Product</span>
            </button>
            
            <button className="action-btn view-alerts" onClick={handleViewAlerts}>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M18 8A6 6 0 006 8C6 15.3 3 17 3 17H21S18 15.3 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M13.73 21A2 2 0 0110.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>View Alerts</span>
            </button>
            
            <button className="action-btn generate-report" onClick={handleGenerateReport}>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6A2 2 0 004 4V20A2 2 0 006 22H18A2 2 0 0020 20V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <polyline points="10,9 9,9 8,9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Generate Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}