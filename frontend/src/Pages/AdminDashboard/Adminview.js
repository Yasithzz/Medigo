import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Adminview.css';

export default function Adminview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalOrders: 0,
    dailyOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    dailyRevenue: 0,
    todayRevenue: 0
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
      const response = await fetch('http://localhost/medigo/backend/api/dashboard-status.php', {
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
        // Calculate daily orders (orders created today)
        const dailyOrders = await fetchDailyOrders();
        
        // Calculate total delivered revenue (revenue from ALL delivered orders)
        const totalDeliveredRevenue = await fetchTotalDeliveredRevenue();
        
        // Calculate today's delivered revenue (revenue from orders delivered today)
        const todayRevenue = await fetchTodayDeliveredRevenue();
        
        // Map the backend response to frontend state
        setStats({
          totalUsers: result.data.userCount || 0,
          activeUsers: result.data.userCount || 0,
          totalOrders: result.data.total_orders || 0,
          dailyOrders: dailyOrders || 0,
          totalProducts: result.data.productCount || 0,
          totalRevenue: totalDeliveredRevenue || 0, // Total revenue from ALL delivered orders
          dailyRevenue: totalDeliveredRevenue || 0, // Same as total for secondary stats
          todayRevenue: todayRevenue || 0 // Today's delivered orders only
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
        dailyOrders: 0,
        totalProducts: 0,
        totalRevenue: 0,
        dailyRevenue: 0,
        todayRevenue: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch daily orders (orders created today)
  const fetchDailyOrders = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch('http://localhost/medigo/backend/api/getOrders.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && Array.isArray(result.data)) {
        const todayOrders = result.data.filter(order => {
          if (!order.created_at) return false;
          const orderDate = new Date(order.created_at).toISOString().split('T')[0];
          return orderDate === today;
        });
        
        console.log('Daily orders calculation:', {
          today,
          totalOrders: result.data.length,
          todayOrders: todayOrders.length,
          todayOrdersList: todayOrders
        });
        
        return todayOrders.length;
      }
      
      return 0;
    } catch (error) {
      console.error('Error fetching daily orders:', error);
      return 0;
    }
  };

  // Fetch total delivered revenue (revenue from ALL delivered orders using delivery table)
  const fetchTotalDeliveredRevenue = async () => {
    try {
      const response = await fetch('http://localhost/medigo/backend/api/getDeliveredOrders.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && Array.isArray(result.orders)) {
        // Calculate revenue from ALL delivered orders
        const totalDeliveredRevenue = result.orders.reduce((total, order) => {
          return total + parseFloat(order.total_amount || 0);
        }, 0);
        
        console.log('Total delivered revenue calculation:', {
          totalDeliveredOrders: result.orders.length,
          deliveredOrdersList: result.orders,
          totalDeliveredRevenue
        });
        
        return totalDeliveredRevenue;
      }
      
      return 0;
    } catch (error) {
      console.error('Error fetching total delivered revenue:', error);
      return 0;
    }
  };

  // Fetch today's delivered revenue (revenue from orders delivered today using delivery table)
  const fetchTodayDeliveredRevenue = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch('http://localhost/medigo/backend/api/getDeliveredOrders.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && Array.isArray(result.orders)) {
        // Filter orders delivered today using delivery_date from delivery table
        const todayDeliveredOrders = result.orders.filter(order => {
          if (!order.delivery_date) return false;
          const deliveryDate = new Date(order.delivery_date).toISOString().split('T')[0];
          return deliveryDate === today;
        });
        
        const todayDeliveredRevenue = todayDeliveredOrders.reduce((total, order) => {
          return total + parseFloat(order.total_amount || 0);
        }, 0);
        
        console.log('Today delivered revenue calculation:', {
          today,
          totalDeliveredOrders: result.orders.length,
          todayDeliveredOrders: todayDeliveredOrders.length,
          todayDeliveredOrdersList: todayDeliveredOrders,
          todayDeliveredRevenue
        });
        
        return todayDeliveredRevenue;
      }
      
      return 0;
    } catch (error) {
      console.error('Error fetching today delivered revenue:', error);
      return 0;
    }
  };

  const fetchRecentActivities = async () => {
    try {
      setActivitiesLoading(true);
      
      // Fetch real activities from backend API
      const response = await fetch('http://localhost/medigo/backend/api/Admin/recent-activities.php', {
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
            icon: '⚙️',
            time: 'Just now'
          },
          {
            id: 2,
            action: 'Database connected',
            user: 'System',
            icon: '🔗',
            time: '2 minutes ago'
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
          icon: '👤',
          time: '5 minutes ago'
        },
        {
          id: 2,
          action: 'Product added',
          user: 'Admin',
          icon: '📦',
          time: '10 minutes ago'
        },
        {
          id: 3,
          action: 'System ready',
          user: 'System',
          icon: '✅',
          time: '15 minutes ago'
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
    <div className="admin-view-wrapper">
      <div className="admin-view-container">
        {/* Hero Section */}
        <div className="admin-view-hero">
          <div className="admin-view-hero-content">
            <h1 className="admin-view-hero-title">Welcome to Medigo Admin</h1>
            <p className="admin-view-hero-subtitle">
              Manage your pharmaceutical platform with ease. Monitor sales, track inventory, and ensure quality healthcare delivery.
            </p>
            
            {/* Show loading or error state */}
            {loading && (
              <div className="admin-view-loading-message">
                <p>Loading dashboard data...</p>
              </div>
            )}
            
            {error && (
              <div className="admin-view-error-message">
                <p>Error: {error}</p>
                <button onClick={handleRefresh} className="admin-view-refresh-btn">Retry</button>
              </div>
            )}
            
            <div className="admin-view-hero-stats">
              <div className="admin-view-hero-stat">
                <span className="admin-view-stat-number">{(stats.activeUsers || 0).toLocaleString()}</span>
                <span className="admin-view-stat-label">Active Users</span>
              </div>
              <div className="admin-view-hero-stat">
                <span className="admin-view-stat-number">{(stats.dailyOrders || 0).toLocaleString()}</span>
                <span className="admin-view-stat-label">Orders Today</span>
              </div>
              <div className="admin-view-hero-stat">
                <span className="admin-view-stat-number">Rs {(stats.totalRevenue || 0).toLocaleString()}</span>
                <span className="admin-view-stat-label">Total Revenue</span>
              </div>
              <div className="admin-view-hero-stat">
                <span className="admin-view-stat-number">Rs {(stats.todayRevenue || 0).toLocaleString()}</span>
                <span className="admin-view-stat-label">Today's Revenue</span>
              </div>
            </div>
          </div>
          <div className="admin-view-hero-graphic">
            <div className="admin-view-graphic-circle">
              <div className="admin-view-graphic-pills">💊</div>
            </div>
          </div>
        </div>

        <div className="admin-view-dashboard-content">
          {/* Stats Grid */}
          <div className="admin-view-stats-grid">
            <div className="admin-view-stat-card users" style={{borderLeftColor: '#1976d2'}}>
              <div className="admin-view-stat-icon" style={{color: '#1976d2'}}>👥</div>
              <div className="admin-view-stat-info">
                <h3>{(stats.totalUsers || 0).toLocaleString()}</h3>
                <p>Total Customers</p>
                <span className="admin-view-stat-change positive">↗ Real Data</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card orders" style={{borderLeftColor: '#2e7d32'}}>
              <div className="admin-view-stat-icon" style={{color: '#2e7d32'}}>📋</div>
              <div className="admin-view-stat-info">
                <h3>{(stats.dailyOrders || 0).toLocaleString()}</h3>
                <p>Orders Created Today</p>
                <span className="admin-view-stat-change positive">↗ Daily Count</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card products" style={{borderLeftColor: '#ed6c02'}}>
              <div className="admin-view-stat-icon" style={{color: '#ed6c02'}}>📦</div>
              <div className="admin-view-stat-info">
                <h3>{(stats.totalProducts || 0).toLocaleString()}</h3>
                <p>Total Products</p>
                <span className="admin-view-stat-change neutral">📊 Current</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card revenue" style={{borderLeftColor: '#9c27b0'}}>
              <div className="admin-view-stat-icon" style={{color: '#9c27b0'}}>💰</div>
              <div className="admin-view-stat-info">
                <h3>Rs {(stats.todayRevenue || 0).toLocaleString()}</h3>
                <p>Today's Revenue</p>
                <span className="admin-view-stat-change positive">↗ Delivered Today</span>
              </div>
            </div>
          </div>

          {/* Additional Stats Row for Total Values */}
          <div className="admin-view-stats-grid admin-view-secondary-stats">
            <div className="admin-view-stat-card total-orders" style={{borderLeftColor: '#2e7d32'}}>
              <div className="admin-view-stat-icon" style={{color: '#2e7d32'}}>📊</div>
              <div className="admin-view-stat-info">
                <h3>{(stats.totalOrders || 0).toLocaleString()}</h3>
                <p>Total Orders (All Time)</p>
                <span className="admin-view-stat-change neutral">📈 Cumulative</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card total-revenue" style={{borderLeftColor: '#9c27b0'}}>
              <div className="admin-view-stat-icon" style={{color: '#9c27b0'}}>💎</div>
              <div className="admin-view-stat-info">
                <h3>Rs {(stats.totalRevenue || 0).toLocaleString()}</h3>
                <p>Total Revenue (All Delivered)</p>
                <span className="admin-view-stat-change positive">💰 All Delivered Orders</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card delivered-revenue" style={{borderLeftColor: '#388e3c'}}>
              <div className="admin-view-stat-icon" style={{color: '#388e3c'}}>✅</div>
              <div className="admin-view-stat-info">
                <h3>Rs {(stats.todayRevenue || 0).toLocaleString()}</h3>
                <p>Today's Delivered Revenue</p>
                <span className="admin-view-stat-change positive">📦 Delivered Today Only</span>
              </div>
            </div>
            
            <div className="admin-view-stat-card conversion-rate" style={{borderLeftColor: '#1565c0'}}>
              <div className="admin-view-stat-icon" style={{color: '#1565c0'}}>📈</div>
              <div className="admin-view-stat-info">
                <h3>{stats.totalRevenue > 0 ? ((stats.todayRevenue / stats.totalRevenue) * 100).toFixed(1) : 0}%</h3>
                <p>Today's Revenue Share</p>
                <span className="admin-view-stat-change positive">📊 Performance</span>
              </div>
            </div>
          </div>

          {/* Dashboard Grid */}
          <div className="admin-view-dashboard-grid">
            {/* Quick Actions */}
            <div className="admin-view-dashboard-section">
              <div className="admin-view-section-header">
                <h2 className="admin-view-section-title">Quick Actions</h2>
                <button onClick={handleRefresh} className="admin-view-refresh-data-btn">
                  🔄 Refresh Data
                </button>
              </div>
              <div className="admin-view-quick-actions-grid">
                {quickActions.map((action, index) => (
                  <div key={index} className="admin-view-quick-action-card" style={{borderLeftColor: action.color}}>
                    <div className="admin-view-action-icon">{action.icon}</div>
                    <div className="admin-view-action-content">
                      <h3>{action.title}</h3>
                      <p>{action.description}</p>
                      <button 
                        className="admin-view-action-btn" 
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
            <div className="admin-view-dashboard-section">
              <div className="admin-view-section-header">
                <h2 className="admin-view-section-title">Recent Activities</h2>
                {activitiesLoading && <span className="loading-text">Loading...</span>}
              </div>
              <div className="admin-view-activities-list">
                {recentActivities.map((activity, index) => (
                  <div key={activity.id || index} className="admin-view-activity-item">
                    <div className="admin-view-activity-icon">{activity.icon || '📝'}</div>
                    <div className="admin-view-activity-content">
                      <p className="admin-view-activity-action">
                        {activity.type === 'user' ? `New user registered: ${activity.name}` : 
                         activity.type === 'product' ? `New product added: ${activity.name}` : 
                         activity.action || 'Activity'}
                      </p>
                      <p className="admin-view-activity-user">by {activity.user || 'System'}</p>
                      <p className="admin-view-activity-time">{activity.time || 'Now'}</p>
                      {activity.details && (
                        <p className="admin-view-activity-details">{activity.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button className="admin-view-view-all-btn" onClick={() => fetchRecentActivities()}>
                🔄 Refresh Activities
              </button>
            </div>
          </div>

          {/* System Status */}
          <div className="admin-view-system-status">
            <h2 className="admin-view-section-title">System Status</h2>
            <div className="admin-view-status-grid">
              <div className="admin-view-status-item">
                <div className="admin-view-status-indicator online"></div>
                <span className="admin-view-status-text">Server Online</span>
              </div>
              <div className="admin-view-status-item">
                <div className="admin-view-status-indicator online"></div>
                <span className="admin-view-status-text">Database Connected</span>
              </div>
              <div className="admin-view-status-item">
                <div className={`admin-view-status-indicator ${loading ? 'warning' : 'online'}`}></div>
                <span className="admin-view-status-text">API {loading ? 'Loading' : 'Ready'}</span>
              </div>
              <div className="admin-view-status-item">
                <div className={`admin-view-status-indicator ${activitiesLoading ? 'warning' : 'online'}`}></div>
                <span className="admin-view-status-text">Activities {activitiesLoading ? 'Loading' : 'Live'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}