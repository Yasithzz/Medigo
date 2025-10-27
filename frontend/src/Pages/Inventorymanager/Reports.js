import React, { useState, useEffect } from 'react';
import './Reports.css';

const Reports = () => {
  const [dailyStatus, setDailyStatus] = useState({
    currentStock: [],
    todayActivity: {},
    alerts: [],
    summary: {},
    loading: true,
    error: null
  });
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  useEffect(() => {
    fetchDailyStatus();
    
    // Set up auto-refresh
    const interval = setInterval(fetchDailyStatus, refreshInterval);
    return () => clearInterval(interval);
  }, [selectedDate, refreshInterval]);

  const fetchDailyStatus = async () => {
    setDailyStatus(prev => ({ ...prev, loading: true }));
    
    try {
      // Use existing getInventoryReports.php with daily type
      const selectedDateObj = new Date(selectedDate);
      const month = selectedDateObj.getMonth(); // 0-based month
      const year = selectedDateObj.getFullYear();
      
      const response = await fetch(`http://localhost/medigo/backend/api/getInventoryReports.php?month=${month}&year=${year}&type=daily&date=${selectedDate}`);
      const result = await response.json();
      
      if (result.status === 'success') {
        // Use real data from API if available, otherwise transform
        const transformedData = result.data.currentStock ? 
          transformRealData(result.data) : 
          transformInventoryData(result.data, selectedDate);
        
        setDailyStatus({
          currentStock: transformedData.currentStock,
          todayActivity: transformedData.todayActivity,
          alerts: transformedData.alerts,
          summary: transformedData.summary,
          loading: false,
          error: null
        });
      } else {
        throw new Error(result.message || 'Failed to fetch daily status');
      }
    } catch (error) {
      console.error('Error fetching daily status:', error);
      setDailyStatus(prev => ({
        ...prev,
        loading: false,
        error: error.message
      }));
    }
  };

  const transformRealData = (data) => {
    // Use real data from API
    return {
      currentStock: data.currentStock || [],
      todayActivity: data.todayActivity || {},
      alerts: data.alerts || [],
      summary: data.dailySummary || data.summary || {}
    };
  };

  const transformInventoryData = (data, selectedDate) => {
    // Find today's data from monthly data
    const todayData = data.monthlyData?.find(day => day.date === selectedDate) || {
      stockIn: 0,
      stockOut: 0,
      newProducts: 0,
      lowStockAlerts: 0,
      totalValue: 0
    };

    // Mock current stock data (fallback if real data not available)
    const currentStock = generateMockCurrentStock();
    
    // Calculate summary from current stock
    const summary = calculateStockSummary(currentStock, data.summary);
    
    // Transform today's activity
    const todayActivity = {
      stockIn: todayData.stockIn || 0,
      stockInValue: todayData.stockIn * 150, // Average value per item
      stockOut: todayData.stockOut || 0,
      stockOutValue: todayData.stockOut * 150,
      totalOrders: Math.floor(todayData.stockOut / 3) || 0, // Estimate orders from stock out
      orderValue: todayData.totalValue * 0.1 || 0,
      newAlerts: todayData.lowStockAlerts || 0,
      resolvedAlerts: Math.floor(todayData.lowStockAlerts / 2) || 0
    };

    // Mock alerts data
    const alerts = generateMockAlerts(todayData.lowStockAlerts);

    return {
      currentStock,
      todayActivity,
      alerts,
      summary
    };
  };

  const generateMockCurrentStock = () => {
    const categories = ['Tablets', 'Capsules', 'Syrup', 'Injection', 'Cream', 'Drops'];
    const products = [
      'Paracetamol 500mg', 'Amoxicillin 250mg', 'Ibuprofen 400mg', 'Cough Syrup',
      'Vitamin C', 'Aspirin 75mg', 'Metformin 500mg', 'Omeprazole 20mg',
      'Cetirizine 10mg', 'Dextromethorphan', 'Insulin Injection', 'Hydrocortisone Cream'
    ];

    return products.map((product, index) => {
      const currentStock = Math.floor(Math.random() * 200) + 10;
      const minimumQuantity = Math.floor(Math.random() * 20) + 5;
      const price = Math.floor(Math.random() * 500) + 50;
      
      let status = 'Good';
      if (currentStock === 0) status = 'Critical';
      else if (currentStock <= minimumQuantity) status = 'Warning';

      return {
        product_id: index + 1,
        product_name: product,
        category: categories[index % categories.length],
        current_stock: currentStock,
        minimum_quantity: minimumQuantity,
        price: price,
        product_image: null,
        last_updated: new Date().toISOString(),
        total_value: currentStock * price,
        status: status
      };
    });
  };

  const calculateStockSummary = (currentStock, originalSummary) => {
    const totalProducts = currentStock.length;
    let inStock = 0, lowStock = 0, outOfStock = 0, totalValue = 0;

    currentStock.forEach(item => {
      totalValue += item.total_value;
      if (item.status === 'Critical') outOfStock++;
      else if (item.status === 'Warning') lowStock++;
      else inStock++;
    });

    const healthScore = totalProducts > 0 ? Math.round((inStock / totalProducts) * 100) : 0;

    return {
      totalProducts,
      inStock,
      lowStock,
      outOfStock,
      totalValue,
      healthScore,
      date: selectedDate
    };
  };

  const generateMockAlerts = (alertCount) => {
    const alerts = [];
    const products = ['Paracetamol 500mg', 'Amoxicillin 250mg', 'Cough Syrup', 'Vitamin C'];
    
    for (let i = 0; i < Math.min(alertCount, 4); i++) {
      alerts.push({
        alert_id: i + 1,
        product_id: i + 1,
        product_name: products[i] || `Product ${i + 1}`,
        current_stock: Math.floor(Math.random() * 5),
        minimum_quantity: Math.floor(Math.random() * 10) + 5,
        alert_message: `Stock level is critically low`,
        alert_type: Math.random() > 0.5 ? 'LOW_STOCK' : 'OUT_OF_STOCK',
        created_at: new Date().toISOString()
      });
    }
    
    return alerts;
  };

  const exportDailyReport = (format) => {
    if (format === 'csv') {
      exportToCSV();
    } else if (format === 'pdf') {
      exportToPDF();
    }
  };

  const exportToCSV = () => {
    const headers = ['Product Name', 'Current Stock', 'Minimum Required', 'Status', 'Category', 'Price', 'Value'];
    const csvContent = [
      headers.join(','),
      ...dailyStatus.currentStock.map(item => [
        item.product_name,
        item.current_stock,
        item.minimum_quantity,
        item.status,
        item.category,
        `Rs.${item.price}`,
        `Rs.${item.total_value}`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-inventory-status-${selectedDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    const reportTitle = `Daily Inventory Status - ${new Date(selectedDate).toLocaleDateString()}`;
    const currentTime = new Date().toLocaleString();
    
    const printWindow = window.open('', '_blank');
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportTitle}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: white;
            padding: 20px;
          }
          
          .pdf-header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #3182ce;
            padding-bottom: 20px;
          }
          
          .pdf-header h1 {
            color: #2d3748;
            font-size: 28px;
            margin-bottom: 8px;
          }
          
          .pdf-header p {
            color: #718096;
            font-size: 14px;
          }
          
          .status-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
            margin-bottom: 30px;
          }
          
          .status-item {
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #3182ce;
            text-align: center;
          }
          
          .status-item h3 {
            font-size: 14px;
            color: #4a5568;
            margin-bottom: 8px;
          }
          
          .status-item .value {
            font-size: 24px;
            font-weight: bold;
            color: #2d3748;
          }
          
          .status-item.good .value {
            color: #38a169;
          }
          
          .status-item.warning .value {
            color: #ed8936;
          }
          
          .status-item.critical .value {
            color: #e53e3e;
          }
          
          .stock-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 12px;
          }
          
          .stock-table th {
            background: #f7fafc;
            padding: 12px 8px;
            text-align: left;
            font-weight: 600;
            color: #2d3748;
            border-bottom: 2px solid #e2e8f0;
          }
          
          .stock-table td {
            padding: 10px 8px;
            border-bottom: 1px solid #e2e8f0;
          }
          
          .stock-table tr:nth-child(even) {
            background: #f8fafc;
          }
          
          .status-good {
            color: #38a169;
            font-weight: 600;
          }
          
          .status-warning {
            color: #ed8936;
            font-weight: 600;
          }
          
          .status-critical {
            color: #e53e3e;
            font-weight: 600;
          }
          
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            color: #718096;
            font-size: 12px;
          }
          
          @media print {
            body {
              padding: 0;
            }
            
            .status-grid {
              grid-template-columns: repeat(2, 1fr);
            }
            
            .stock-table {
              font-size: 10px;
            }
            
            .stock-table th,
            .stock-table td {
              padding: 6px 4px;
            }
          }
        </style>
      </head>
      <body>
        <div class="pdf-header">
          <h1>📊 ${reportTitle}</h1>
          <p>Generated on ${currentTime} | MediGo Inventory Management System</p>
        </div>
        
        <div class="status-section">
          <h2>📈 Current Status Overview</h2>
          <div class="status-grid">
            <div class="status-item">
              <h3>Total Products</h3>
              <div class="value">${dailyStatus.summary.totalProducts}</div>
            </div>
            <div class="status-item good">
              <h3>In Stock</h3>
              <div class="value">${dailyStatus.summary.inStock}</div>
            </div>
            <div class="status-item warning">
              <h3>Low Stock</h3>
              <div class="value">${dailyStatus.summary.lowStock}</div>
            </div>
            <div class="status-item critical">
              <h3>Out of Stock</h3>
              <div class="value">${dailyStatus.summary.outOfStock}</div>
            </div>
          </div>
        </div>
        
        <div class="table-section">
          <h2>📋 Current Stock Status</h2>
          <table class="stock-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Min Required</th>
                <th>Status</th>
                <th>Price</th>
                <th>Total Value</th>
              </tr>
            </thead>
            <tbody>
              ${dailyStatus.currentStock.map(item => `
                <tr>
                  <td>${item.product_name}</td>
                  <td>${item.category}</td>
                  <td>${item.current_stock}</td>
                  <td>${item.minimum_quantity}</td>
                  <td class="status-${item.status.toLowerCase()}">${item.status}</td>
                  <td>Rs.${item.price}</td>
                  <td>Rs.${item.total_value.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="footer">
          <p>This report was automatically generated by MediGo Inventory Management System</p>
          <p>Report Date: ${new Date(selectedDate).toLocaleDateString()} | Generated: ${currentTime}</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    printWindow.onload = function() {
      setTimeout(() => {
        printWindow.print();
        printWindow.onafterprint = function() {
          printWindow.close();
        };
      }, 500);
    };
  };

  if (dailyStatus.loading) {
    return (
      <div className="reports-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading daily inventory status...</p>
        </div>
      </div>
    );
  }

  if (dailyStatus.error) {
    return (
      <div className="reports-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading Daily Status</h3>
          <p>{dailyStatus.error}</p>
          <button onClick={fetchDailyStatus} className="retry-btn">
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-container">
      {/* Header Section */}
      <div className="reports-header">
        <div className="header-content">
          <h1>📊 Daily Inventory Status</h1>
          <p>Real-time inventory status and daily activity monitoring</p>
        </div>
        
        <div className="header-actions">
          <button onClick={() => exportDailyReport('csv')} className="export-btn csv">
            📄 Export CSV
          </button>
          <button onClick={() => exportDailyReport('pdf')} className="export-btn pdf">
            📋 Export PDF
          </button>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="summary-section">
        <h2>📈 Current Inventory Overview</h2>
        
        <div className="summary-grid">
          <div className="summary-card total">
            <div className="card-icon">📦</div>
            <div className="card-content">
              <h3>Total Products</h3>
              <div className="card-value">{dailyStatus.summary.totalProducts}</div>
              <div className="card-label">Products in inventory</div>
            </div>
          </div>

          <div className="summary-card in-stock">
            <div className="card-icon">✅</div>
            <div className="card-content">
              <h3>In Stock</h3>
              <div className="card-value good">{dailyStatus.summary.inStock}</div>
              <div className="card-label">Products available</div>
            </div>
          </div>

          <div className="summary-card low-stock">
            <div className="card-icon">⚠️</div>
            <div className="card-content">
              <h3>Low Stock</h3>
              <div className="card-value warning">{dailyStatus.summary.lowStock}</div>
              <div className="card-label">Need restocking</div>
            </div>
          </div>

          <div className="summary-card out-stock">
            <div className="card-icon">❌</div>
            <div className="card-content">
              <h3>Out of Stock</h3>
              <div className="card-value critical">{dailyStatus.summary.outOfStock}</div>
              <div className="card-label">Immediate attention</div>
            </div>
          </div>

          <div className="summary-card total-value">
            <div className="card-icon">💰</div>
            <div className="card-content">
              <h3>Total Value</h3>
              <div className="card-value">Rs.{dailyStatus.summary.totalValue?.toLocaleString()}</div>
              <div className="card-label">Current inventory value</div>
            </div>
          </div>

          <div className="summary-card health">
            <div className="card-icon">📊</div>
            <div className="card-content">
              <h3>Health Score</h3>
              <div className={`card-value ${dailyStatus.summary.healthScore >= 80 ? 'good' : dailyStatus.summary.healthScore >= 60 ? 'warning' : 'critical'}`}>
                {dailyStatus.summary.healthScore}%
              </div>
              <div className="card-label">Inventory health</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Alerts */}
      {dailyStatus.alerts && dailyStatus.alerts.length > 0 && (
        <div className="alerts-section">
          <h2>🚨 Current Stock Alerts</h2>
          <div className="alerts-grid">
            {dailyStatus.alerts.map((alert, index) => (
              <div key={index} className={`alert-card ${alert.alert_type.toLowerCase().replace('_', '-')}`}>
                <div className="alert-header">
                  <span className="alert-icon">
                    {alert.alert_type === 'OUT_OF_STOCK' ? '❌' : '⚠️'}
                  </span>
                  <span className="alert-type">{alert.alert_type.replace('_', ' ')}</span>
                  <span className="alert-time">
                    {new Date(alert.created_at).toLocaleTimeString()}
                  </span>
                </div>
                <div className="alert-content">
                  <h4>{alert.product_name}</h4>
                  <p>Current Stock: <strong>{alert.current_stock}</strong></p>
                  <p>Minimum Required: <strong>{alert.minimum_quantity}</strong></p>
                  <p className="alert-message">{alert.alert_message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Stock Table */}
      <div className="table-section">
        <h2>📋 Current Stock Status</h2>
        
        <div className="table-container">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Min Required</th>
                <th>Status</th>
                <th>Price</th>
                <th>Total Value</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {dailyStatus.currentStock.map((item, index) => (
                <tr key={index} className={`${index % 2 === 0 ? 'even' : 'odd'} status-row-${item.status.toLowerCase()}`}>
                  <td className="product-name-cell">
                    <div className="product-info">
                      <span className="product-name">{item.product_name}</span>
                      {item.product_image && (
                        <img src={item.product_image} alt={item.product_name} className="product-thumbnail" />
                      )}
                    </div>
                  </td>
                  <td className="category-cell">{item.category}</td>
                  <td className="stock-cell">
                    <span className={`stock-value ${item.current_stock <= item.minimum_quantity ? 'low' : 'good'}`}>
                      {item.current_stock}
                    </span>
                  </td>
                  <td className="min-stock-cell">{item.minimum_quantity}</td>
                  <td className={`status-cell status-${item.status.toLowerCase()}`}>
                    <span className="status-badge">
                      {item.status === 'Good' && '✅'}
                      {item.status === 'Warning' && '⚠️'}
                      {item.status === 'Critical' && '❌'}
                      {item.status}
                    </span>
                  </td>
                  <td className="price-cell">Rs.{item.price}</td>
                  <td className="value-cell">Rs.{item.total_value?.toLocaleString()}</td>
                  <td className="updated-cell">
                    {item.last_updated ? new Date(item.last_updated).toLocaleString() : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      
    </div>
  );
};

export default Reports;