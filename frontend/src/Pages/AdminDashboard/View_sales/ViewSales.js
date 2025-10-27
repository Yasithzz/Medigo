import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ViewSales.css';

export default function ViewSales() {
  const navigate = useNavigate();
  const [salesData, setSalesData] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('delivered'); // Default to delivered orders only
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  const [stats, setStats] = useState({
    totalSales: 0,
    todaySales: 0,
    weeklySales: 0,
    monthlySales: 0,
    totalRevenue: 0,
    todayRevenue: 0 // Changed from averageOrderValue to todayRevenue
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    fetchSalesData();
  }, []);

  useEffect(() => {
    filterSalesData();
  }, [salesData, statusFilter, searchTerm, dateFilter, customDateRange]);

  const fetchSalesData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch delivered orders as sales data
      const response = await fetch('http://localhost/medigo/backend/api/getDeliveredOrders.php');
      
      if (!response.ok) {
        throw new Error('Failed to fetch sales data');
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log('Fetched sales data:', result.orders); // Debug log to check delivery_date
        setSalesData(result.orders || []);
        calculateStats(result.orders || []);
        setMessage(`Loaded ${(result.orders || []).length} sales records`);
        setMessageType('success');
      } else {
        throw new Error(result.message || 'Failed to fetch sales data');
      }
    } catch (err) {
      console.error('Error fetching sales:', err);
      setError(err.message);
      setSalesData([]);
      setFilteredSales([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (sales) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Calculate stats based on delivery date if available, otherwise use created_at
    const todaySales = sales.filter(sale => {
      const deliveryDate = sale.delivery_date ? new Date(sale.delivery_date) : new Date(sale.created_at);
      return deliveryDate >= today;
    });

    const weeklySales = sales.filter(sale => {
      const deliveryDate = sale.delivery_date ? new Date(sale.delivery_date) : new Date(sale.created_at);
      return deliveryDate >= weekAgo;
    });

    const monthlySales = sales.filter(sale => {
      const deliveryDate = sale.delivery_date ? new Date(sale.delivery_date) : new Date(sale.created_at);
      return deliveryDate >= monthAgo;
    });

    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0);
    
    // Calculate today's revenue from delivered orders
    const todayRevenue = todaySales.reduce((sum, sale) => sum + parseFloat(sale.total_amount || 0), 0);

    setStats({
      totalSales: sales.length,
      todaySales: todaySales.length,
      weeklySales: weeklySales.length,
      monthlySales: monthlySales.length,
      totalRevenue,
      todayRevenue // Changed from averageOrderValue to todayRevenue
    });
  };

  const filterSalesData = () => {
    let filtered = [...salesData];

    // Filter by status if needed (though we default to delivered)
    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter(sale => 
        sale.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(sale => 
        sale.customer_name?.toLowerCase().includes(searchLower) ||
        sale.customer_email?.toLowerCase().includes(searchLower) ||
        sale.order_id.toString().includes(searchTerm)
      );
    }

    // Filter by delivery date (prioritize delivery date over created_at)
    if (dateFilter || (customDateRange.start && customDateRange.end)) {
      const now = new Date();
      let startDate, endDate;

      if (customDateRange.start && customDateRange.end) {
        startDate = new Date(customDateRange.start);
        endDate = new Date(customDateRange.end);
        endDate.setHours(23, 59, 59, 999); // End of day
      } else {
        switch (dateFilter) {
          case 'today':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            break;
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            endDate = now;
            break;
          case 'month':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            endDate = now;
            break;
          case 'quarter':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            endDate = now;
            break;
          case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = now;
            break;
          default:
            startDate = null;
            endDate = null;
        }
      }

      if (startDate && endDate) {
        filtered = filtered.filter(sale => {
          // Use delivery_date if available, otherwise fall back to created_at
          const saleDate = sale.delivery_date ? new Date(sale.delivery_date) : new Date(sale.created_at);
          return saleDate >= startDate && saleDate <= endDate;
        });
      }
    }

    setFilteredSales(filtered);
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00' || dateString === '0000-00-00 00:00:00') return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'N/A';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(amount).replace('PKR', 'Rs.');
  };

  const handleRefresh = () => {
    fetchSalesData();
  };

  const clearFilters = () => {
    setStatusFilter('delivered');
    setSearchTerm('');
    setDateFilter('');
    setCustomDateRange({ start: '', end: '' });
  };

  const exportToCSV = () => {
    try {
      const headers = [
        'Order ID',
        'Customer Name',
        'Customer Email',
        'Sale Date',
        'Delivered Date',
        'Status',
        'Items Count',
        'Amount (Rs.)',
        'Revenue'
      ];

      const csvData = filteredSales.map(sale => [
        sale.order_id,
        sale.customer_name || 'N/A',
        sale.customer_email || 'N/A',
        formatDate(sale.created_at),
        formatDate(sale.delivery_date),
        sale.status,
        sale.item_count || 0,
        parseFloat(sale.total_amount || 0).toFixed(2),
        parseFloat(sale.total_amount || 0).toFixed(2)
      ]);

      const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setMessage('Sales data exported to CSV successfully!');
      setMessageType('success');
    } catch (err) {
      setMessage('Error exporting CSV: ' + err.message);
      setMessageType('error');
    }
  };

  const exportToPDF = () => {
    try {
      const printWindow = window.open('', '_blank');
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Sales Report</title>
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
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 0.85rem; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #1976d2; color: white; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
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
            <h1>Sales Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString('en-LK', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
            <p>Total Sales: ${filteredSales.length}</p>
          </div>

          <div class="summary">
            <div class="summary-grid">
              <div class="summary-item">
                <h3>${stats.totalSales}</h3>
                <p>Total Sales</p>
              </div>
              <div class="summary-item">
                <h3>${stats.todaySales}</h3>
                <p>Today's Sales</p>
              </div>
              <div class="summary-item">
                <h3>${stats.weeklySales}</h3>
                <p>Weekly Sales</p>
              </div>
              <div class="summary-item">
                <h3>${formatCurrency(stats.todayRevenue)}</h3>
                <p>Today's Revenue</p>
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Sale Date</th>
                <th>Delivered Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${filteredSales.map(sale => `
                <tr>
                  <td>#${sale.order_id}</td>
                  <td>
                    <strong>${sale.customer_name || 'N/A'}</strong><br>
                    <small>${sale.customer_email || 'N/A'}</small>
                  </td>
                  <td>${formatDate(sale.created_at)}</td>
                  <td>${formatDate(sale.delivery_date)}</td>
                  <td>${sale.status?.toUpperCase() || 'UNKNOWN'}</td>
                  <td>${sale.item_count || 0} items</td>
                  <td>${formatCurrency(sale.total_amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p><strong>MediGo Sales Management System</strong></p>
            <p>This report contains ${filteredSales.length} sales records</p>
          </div>

          <div class="no-print">
            <button class="close-btn" onclick="window.print()">Print Report</button>
            <button class="close-btn" onclick="window.close()">Close</button>
          </div>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      setMessage('PDF export window opened successfully!');
      setMessageType('success');
    } catch (err) {
      setMessage('Error generating PDF: ' + err.message);
      setMessageType('error');
    }
  };

  return (
    <div className="manage-sales-container">
      <div className="manage-sales-header">
        <h1>Sales Management</h1>
        <p>Monitor and analyze sales performance with comprehensive filtering and reporting</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`alert-message ${messageType}`}>
          <span className="alert-icon">
            {messageType === 'success' ? '✅' : messageType === 'error' ? '⚠️' : 'ℹ️'}
          </span>
          {message}
          <button 
            className="alert-close"
            onClick={() => { setMessage(''); setMessageType(''); }}
          >
            ×
          </button>
        </div>
      )}

      {/* Sales Statistics */}
      <div className="sales-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{stats.totalSales}</h3>
            <p>Total Sales</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <h3>{stats.todaySales}</h3>
            <p>Today's Sales</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.totalRevenue)}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💵</div>
          <div className="stat-info">
            <h3>{formatCurrency(stats.todayRevenue)}</h3>
            <p>Today's Revenue</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="sales-controls">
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
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="delivered">Delivered</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="filter-section">
          <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Delivery Dates</option>
            <option value="today">Delivered Today</option>
            <option value="week">Delivered Last 7 Days</option>
            <option value="month">Delivered Last 30 Days</option>
            <option value="quarter">Delivered Last 90 Days</option>
            <option value="year">Delivered This Year</option>
          </select>
        </div>

        <div className="date-range-section">
          <label className="date-range-label">Filter by Delivery Date:</label>
          <input
            type="date"
            value={customDateRange.start}
            onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="date-input"
            placeholder="Start Date"
          />
          <span className="date-separator">to</span>
          <input
            type="date"
            value={customDateRange.end}
            onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="date-input"
            placeholder="End Date"
          />
        </div>

        <div className="results-info">
          Sales Found: <span className="sales-count">{filteredSales.length}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sales-actions">
        <button onClick={handleRefresh} className="action-btn refresh-btn">
          🔄 Refresh
        </button>
        <button onClick={clearFilters} className="action-btn clear-btn">
          🗑️ Clear Filters
        </button>
        <button 
          onClick={exportToCSV} 
          className="action-btn export-btn"
          disabled={filteredSales.length === 0}
          title={filteredSales.length === 0 ? 'No sales to export' : 'Export as CSV'}
        >
          📄 Export CSV
        </button>
        <button 
          onClick={exportToPDF} 
          className="action-btn export-btn"
          disabled={filteredSales.length === 0}
          title={filteredSales.length === 0 ? 'No sales to export' : 'Export as PDF'}
        >
          📋 Export PDF
        </button>
      </div>

      {/* Sales Table */}
      <div className="sales-table-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading sales data...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>Error: {error}</p>
            <button onClick={handleRefresh} className="retry-btn">
              Retry
            </button>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="no-sales">
            No sales found matching your criteria
          </div>
        ) : (
          <table className="sales-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Sale Date</th>
                <th>Delivered Date</th>
                <th>Status</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => (
                <tr key={sale.order_id} className="sale-row">
                  <td className="sale-id">#{sale.order_id}</td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{sale.customer_name}</div>
                      <div className="customer-email">{sale.customer_email}</div>
                    </div>
                  </td>
                  <td className="sale-date">{formatDate(sale.created_at)}</td>
                  <td className="delivery-date">
                    {sale.delivery_date && sale.delivery_date !== '0000-00-00' && sale.delivery_date !== '0000-00-00 00:00:00' ? (
                      <span className="delivered-badge">
                         {formatDate(sale.delivery_date)}
                      </span>
                    ) : (
                      <span className="no-delivery-date">Not recorded</span>
                    )}
                  </td>
                  <td>
                    <span className="status-badge status-delivered">
                      ✅ {sale.status.charAt(0).toUpperCase() + sale.status.slice(1)}
                    </span>
                  </td>
                  <td className="sale-items">{sale.item_count || 0} items</td>
                  <td className="sale-amount">{formatCurrency(sale.total_amount)}</td>
                  <td className="sale-revenue">{formatCurrency(sale.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}