import React, { useState, useEffect } from 'react';
import './OrderAlert.css';

export default function OrderAlert() {
  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('active'); // 'active', 'resolved', 'all'
  const [filterType, setFilterType] = useState('all'); // 'LOW_STOCK', 'OUT_OF_STOCK', 'all'
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []); // Only fetch once on component mount

  useEffect(() => {
    filterAlerts();
  }, [alerts, searchTerm, filterStatus, filterType]); // Filter when any of these change

  const fetchAlerts = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Always fetch all alerts, then filter client-side for better UX
      const response = await fetch(`http://localhost/medigo/backend/api/OrderManager/stockAlerts.php?status=all&type=all`);
      const data = await response.json();
      
      if (data.success) {
        setAlerts(data.alerts || []);
      } else {
        setError(data.message || 'Failed to fetch stock alerts');
        setAlerts([]);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
      setError('Failed to connect to server');
      setAlerts([]);
    }
    
    setLoading(false);
  };

  const filterAlerts = () => {
    let filtered = [...alerts];
    
    // Apply status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(alert => !alert.is_resolved);
    } else if (filterStatus === 'resolved') {
      filtered = filtered.filter(alert => alert.is_resolved);
    }
    // 'all' shows everything, no filter needed
    
    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(alert => alert.alert_type === filterType);
    }
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(alert =>
        (alert.product_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (alert.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (alert.alert_message || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredAlerts(filtered);
  };

  const handleResolveAlert = async (alertId) => {
    try {
      const response = await fetch('http://localhost/medigo/backend/api/OrderManager/stockAlerts.php', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ alert_id: alertId })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Alert resolved successfully!');
        
        // Update the alert in the local state instead of refetching
        setAlerts(prevAlerts => 
          prevAlerts.map(alert => 
            alert.alert_id === alertId 
              ? { ...alert, is_resolved: true, resolved_at: new Date().toISOString() }
              : alert
          )
        );
        
        setTimeout(() => {
          setSuccess('');
        }, 3000);
      } else {
        setError(data.message || 'Failed to resolve alert');
        setTimeout(() => {
          setError('');
        }, 3000);
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
      setError('Failed to resolve alert');
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  const getAlertIcon = (alertType) => {
    switch (alertType) {
      case 'OUT_OF_STOCK':
        return '🚨';
      case 'LOW_STOCK':
        return '⚠️';
      default:
        return '📦';
    }
  };

  const getAlertClass = (alertType) => {
    switch (alertType) {
      case 'OUT_OF_STOCK':
        return 'alert-critical';
      case 'LOW_STOCK':
        return 'alert-warning';
      default:
        return 'alert-info';
    }
  };

  const getPriorityLevel = (alertType) => {
    switch (alertType) {
      case 'OUT_OF_STOCK':
        return 'Critical';
      case 'LOW_STOCK':
        return 'Warning';
      default:
        return 'Info';
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getTimeSince = (dateString) => {
    if (!dateString) return 'Unknown time';
    
    try {
      const now = new Date();
      const alertDate = new Date(dateString);
      const diffMs = now - alertDate;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } catch (error) {
      return 'Unknown time';
    }
  };

  // Calculate stats from all alerts, not just filtered ones
  const activeAlertsCount = alerts.filter(alert => !alert.is_resolved).length;
  const criticalAlertsCount = alerts.filter(alert => alert.alert_type === 'OUT_OF_STOCK' && !alert.is_resolved).length;

  return (
    <div className="order-alert-container">
      <div className="alert-header">
        <div className="header-content">
          <h1>📋 Stock Alert Management</h1>
          <p>Monitor and manage inventory stock alerts</p>
        </div>
        
        <div className="alert-stats">
          <div className="stat-card critical">
            <div className="stat-number">{criticalAlertsCount}</div>
            <div className="stat-label">Critical Alerts</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-number">{activeAlertsCount}</div>
            <div className="stat-label">Active Alerts</div>
          </div>
          <div className="stat-card total">
            <div className="stat-number">{alerts.length}</div>
            <div className="stat-label">Total Alerts</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert-message error">
          <span className="alert-icon">❌</span>
          {error}
        </div>
      )}

      {success && (
        <div className="alert-message success">
          <span className="alert-icon">✅</span>
          {success}
        </div>
      )}

      {/* FILTERS SECTION - ONE LINE LAYOUT */}
      <div className="alert-controls">
        <div className="filters-left">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search by product name, category, or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="search-icon">🔍</div>
          </div>

          <div className="filter-container">
            <label className="filter-label">Filter by Status:</label>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="active">Active Alerts</option>
              <option value="resolved">Resolved Alerts</option>
              <option value="all">All Alerts</option>
            </select>
          </div>

          <div className="filter-container">
            <label className="filter-label">Filter by Type:</label>
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Types</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
            </select>
          </div>
        </div>

        <div className="filters-right">
          <button 
            className="refresh-btn" 
            onClick={fetchAlerts}
            disabled={loading}
          >
            🔄 {loading ? 'Loading...' : 'Refresh'}
          </button>

          <div className="alerts-count">
            Showing <strong>{filteredAlerts.length}</strong> of <strong>{alerts.length}</strong> alerts
          </div>
        </div>
      </div>

      {/* Alert List */}
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading stock alerts...</p>
        </div>
      ) : filteredAlerts.length > 0 ? (
        <div className="alerts-list">
          {filteredAlerts.map((alert) => (
            <div 
              key={alert.alert_id} 
              className={`alert-card ${getAlertClass(alert.alert_type)} ${alert.is_resolved ? 'resolved' : 'active-card'}`}
            >
              <div className="alert-header-card">
                <div className="alert-type-section">
                  <span className="alert-type-icon">{getAlertIcon(alert.alert_type)}</span>
                  <div className="alert-type-info">
                    <span className="alert-type-label">{getPriorityLevel(alert.alert_type)}</span>
                    <span className="alert-time">{getTimeSince(alert.created_at)}</span>
                  </div>
                </div>
                
                <div className="alert-status">
                  {alert.is_resolved ? (
                    <span className="status-badge resolved">✅ Resolved</span>
                  ) : (
                    <span className="status-badge active">🔴 Active</span>
                  )}
                </div>
              </div>

              <div className="alert-content">
                <div className="product-info">
                  {alert.image && (
                    <img 
                      src={alert.image} 
                      alt={alert.product_name || 'Product'}
                      className="product-thumbnail"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="product-details">
                    <h3 className="product-name">{alert.product_name || 'Unknown Product'}</h3>
                    {alert.category && (
                      <span className="product-category">{alert.category}</span>
                    )}
                    {alert.price && (
                      <span className="product-price">Rs. {alert.price}</span>
                    )}
                  </div>
                </div>

                <div className="alert-message">
                  <p>{alert.alert_message || 'No message available'}</p>
                </div>

                <div className="stock-info">
                  <div className="stock-item">
                    <span className="stock-label">Current Stock:</span>
                    <span className={`stock-value ${(alert.current_stock || 0) === 0 ? 'critical' : 'warning'}`}>
                      {alert.current_stock || 0} units
                    </span>
                  </div>
                  <div className="stock-item">
                    <span className="stock-label">Minimum Required:</span>
                    <span className="stock-value">{alert.minimum_quantity || 0} units</span>
                  </div>
                  <div className="stock-item">
                    <span className="stock-label">Shortage:</span>
                    <span className="stock-value critical">
                      {Math.max(0, (alert.minimum_quantity || 0) - (alert.current_stock || 0))} units
                    </span>
                  </div>
                </div>
              </div>

              {/* FOOTER WITH PROPER SPACING */}
              <div className="alert-footer spaced-footer">
                <div className="alert-timestamps spaced-timestamps">
                  <div className="timestamp created-timestamp">
                    <span className="timestamp-label">Created:</span>
                    <span className="timestamp-value">{formatDateTime(alert.created_at)}</span>
                  </div>
                  {alert.resolved_at && (
                    <div className="timestamp resolved-timestamp">
                      <span className="timestamp-label">Resolved:</span>
                      <span className="timestamp-value">{formatDateTime(alert.resolved_at)}</span>
                    </div>
                  )}
                </div>

                {/* SPACER DIV FOR BETTER LAYOUT */}
                <div className="footer-spacer"></div>

                {/* ALWAYS SHOW THE RESOLVE BUTTON FOR ACTIVE ALERTS */}
                {!alert.is_resolved && (
                  <div className="alert-actions spaced-actions">
                    <button 
                      className="resolve-btn enhanced-resolve-btn"
                      onClick={() => handleResolveAlert(alert.alert_id)}
                      title="Mark this alert as resolved"
                    >
                      ✓ Mark as Resolved
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-alerts">
          <div className="no-alerts-icon">🎉</div>
          <h3>No Stock Alerts Found</h3>
          <p>
            {filterStatus === 'active' 
              ? "Great! No active stock alerts at the moment." 
              : searchTerm 
                ? `No alerts match your search "${searchTerm}" with current filters.`
                : "No alerts match your current filters."}
          </p>
          {(filterStatus !== 'active' || filterType !== 'all' || searchTerm) && (
            <button 
              className="clear-filters-btn" 
              onClick={() => {
                setFilterStatus('active');
                setFilterType('all');
                setSearchTerm('');
              }}
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}