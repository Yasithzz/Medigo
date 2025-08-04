import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Adminview.css';

export default function Adminview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchRecentActivities();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch real data from backend API
      const response = await fetch('http://localhost/Medigo/backend/api/dashboard-status.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('API Response:', result); // Debug log
      
      if (result.success && result.data) {
        // Map the backend response to frontend state
        setStats({
          totalUsers: result.data.userCount || 0,
          activeUsers: result.data.userCount || 0, // Same as total users for now
          totalOrders: result.data.orderCount || 0,
          totalProducts: result.data.productCount || 0,
          totalRevenue: result.data.revenue || 0
        });
      } else {
        throw new Error(result.message || 'Failed to fetch dashboard data');
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message);
      
      // Fallback to default values if API fails
      setStats({
        totalUsers: 0,
        activeUsers: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalRevenue: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivities = async () => {
    try {
      setActivitiesLoading(true);
      
      // Fetch real activities from backend API
      const response = await fetch('http://localhost/Medigo/backend/api/Admin/recent-activities.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Activities Response:', result); // Debug log
      
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setRecentActivities(result.data);
      } else {
        // Fallback to mock data if no real activities found
        setRecentActivities([
          {
            id: 1,
            action: 'System initialized',
            user: 'Admin',
            icon: '⚙️'
          },
          {
            id: 2,
            action: 'Database connected',
            user: 'System',
            icon: '🔗'
          }
        ]);
      }

    } catch (error) {
      console.error('Error fetching activities:', error);
      
      // Fallback to mock data on error
      setRecentActivities([
        {
          id: 1,
          action: 'User registered',
          user: 'Sample User',
          icon: '👤'
        },
        {
          id: 2,
          action: 'Product added',
          user: 'Admin',
          icon: '📦'
        },
        {
          id: 3,
          action: 'System ready',
          user: 'System',
          icon: '✅'
        }
      ]);
    } finally {
      setActivitiesLoading(false);
    }
  };

  // Function to handle quick action navigation
  const handleQuickActionClick = (path) => {
    navigate(path);
  };

  // Function to refresh dashboard data
  const handleRefresh = () => {
    fetchDashboardData();
    fetchRecentActivities();
  };

  const quickActions = [
    {
      title: 'Manage Users',
      icon: '👥',
      description: 'View and manage user accounts',
      path: '/admin-dashboard/manageusers',
      color: '#1976d2'
    },
    {
      title: 'Add Products',
      icon: '📦',
      description: 'Add new pharmaceutical products',
      path: '/admin-dashboard/products',
      color: '#2e7d32'
    },
    {
      title: 'View Orders',
      icon: '📋',
      description: 'Monitor and process orders',
      path: '/admin-dashboard/orders',
      color: '#ed6c02'
    },
    {
      title: 'Assign Roles',
      icon: '🔐',
      description: 'Manage user permissions',
      path: '/admin-dashboard/roles',
      color: '#9c27b0'
    }
  ];

  return (
    <div className="adminview-container">
      {/* Hero Section */}
      <div className="adminview-hero">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Medigo Admin</h1>
          <p className="hero-subtitle">
            Manage your pharmaceutical platform with ease. Monitor sales, track inventory, and ensure quality healthcare delivery.
          </p>
          
          {/* Show loading or error state */}
          {loading && (
            <div className="loading-message">
              <p>Loading dashboard data...</p>
            </div>
          )}
          
          {error && (
            <div className="error-message">
              <p>Error: {error}</p>
              <button onClick={handleRefresh} className="refresh-btn">Retry</button>
            </div>
          )}
          
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="stat-number">{(stats.activeUsers || 0).toLocaleString()}</span>
              <span className="stat-label">Active Users</span>
            </div>
            <div className="hero-stat">
              <span className="stat-number">{(stats.totalOrders || 0).toLocaleString()}</span>
              <span className="stat-label">Orders Today</span>
            </div>
            <div className="hero-stat">
              <span className="stat-number">Rs {(stats.totalRevenue || 0).toLocaleString()}</span>
              <span className="stat-label">Revenue Today</span>
            </div>
          </div>
        </div>
        <div className="hero-graphic">
          <div className="graphic-circle">
            <div className="graphic-pills">💊</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card users" style={{borderLeftColor: '#1976d2'}}>
            <div className="stat-icon" style={{color: '#1976d2'}}>👥</div>
            <div className="stat-info">
              <h3>{(stats.totalUsers || 0).toLocaleString()}</h3>
              <p>Total Customers</p>
              <span className="stat-change positive">↗ Real Data</span>
            </div>
          </div>
          
          <div className="stat-card orders" style={{borderLeftColor: '#2e7d32'}}>
            <div className="stat-icon" style={{color: '#2e7d32'}}>📋</div>
            <div className="stat-info">
              <h3>{(stats.totalOrders || 0).toLocaleString()}</h3>
              <p>Orders Today</p>
              <span className="stat-change positive">↗ Live Data</span>
            </div>
          </div>
          
          <div className="stat-card products" style={{borderLeftColor: '#ed6c02'}}>
            <div className="stat-icon" style={{color: '#ed6c02'}}>📦</div>
            <div className="stat-info">
              <h3>{(stats.totalProducts || 0).toLocaleString()}</h3>
              <p>Total Products</p>
              <span className="stat-change neutral">📊 Current</span>
            </div>
          </div>
          
          <div className="stat-card revenue" style={{borderLeftColor: '#9c27b0'}}>
            <div className="stat-icon" style={{color: '#9c27b0'}}>💰</div>
            <div className="stat-info">
              <h3>Rs {(stats.totalRevenue || 0).toLocaleString()}</h3>
              <p>Revenue Today</p>
              <span className="stat-change positive">↗ Real Time</span>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="dashboard-grid">
          {/* Quick Actions */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Quick Actions</h2>
              <button onClick={handleRefresh} className="refresh-data-btn">
                🔄 Refresh Data
              </button>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => (
                <div key={index} className="quick-action-card" style={{borderLeftColor: action.color}}>
                  <div className="action-icon">{action.icon}</div>
                  <div className="action-content">
                    <h3>{action.title}</h3>
                    <p>{action.description}</p>
                    <button 
                      className="action-btn" 
                      style={{backgroundColor: action.color}}
                      onClick={() => handleQuickActionClick(action.path)}
                    >
                      Get Started
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Recent Activities</h2>
              {activitiesLoading && <span className="loading-text">Loading...</span>}
            </div>
            <div className="activities-list">
              {recentActivities.map((activity, index) => (
                <div key={activity.id || index} className="activity-item">
                  <div className="activity-icon">{activity.icon || '📝'}</div>
                  <div className="activity-content">
                    <p className="activity-action">
                      {activity.type === 'user' ? `New user registered: ${activity.name}` : 
                       activity.type === 'product' ? `New product added: ${activity.name}` : 
                       activity.action || 'Activity'}
                    </p>
                    <p className="activity-user">by {activity.user || 'System'}</p>
                    {activity.details && (
                      <p className="activity-details">{activity.details}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button className="view-all-btn" onClick={() => fetchRecentActivities()}>
              🔄 Refresh Activities
            </button>
          </div>
        </div>

        {/* System Status */}
        <div className="system-status">
          <h2 className="section-title">System Status</h2>
          <div className="status-grid">
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span className="status-text">Server Online</span>
            </div>
            <div className="status-item">
              <div className="status-indicator online"></div>
              <span className="status-text">Database Connected</span>
            </div>
            <div className="status-item">
              <div className={`status-indicator ${loading ? 'warning' : 'online'}`}></div>
              <span className="status-text">API {loading ? 'Loading' : 'Ready'}</span>
            </div>
            <div className="status-item">
              <div className={`status-indicator ${activitiesLoading ? 'warning' : 'online'}`}></div>
              <span className="status-text">Activities {activitiesLoading ? 'Loading' : 'Live'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}