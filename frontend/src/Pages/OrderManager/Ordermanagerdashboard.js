import React, { useState, useEffect } from 'react';
import OrdermanagerNavbar from '../../Components/OrdermanagerNavbar';

export default function OrderManagerView() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    pendingOrders: 0,
    totalRevenue: 0
  });

  return (
    <div className="ordermanager-page-wrapper">
      <OrdermanagerNavbar/>
      <div className="ordermanager-page-container ordermanager-fade-in">
        <h1>Order Manager Dashboard</h1>
        <p>Welcome to your Order Manager Dashboard</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '30px' }}>
          <div className="ordermanager-card">
            <div className="ordermanager-card-header">Total Products</div>
            <div className="ordermanager-card-body">
              <h2 style={{ color: '#2e7d32', margin: 0 }}>{stats.totalProducts}</h2>
            </div>
          </div>
          
          <div className="ordermanager-card">
            <div className="ordermanager-card-header">Low Stock Items</div>
            <div className="ordermanager-card-body">
              <h2 style={{ color: '#f57c00', margin: 0 }}>{stats.lowStock}</h2>
            </div>
          </div>
          
          <div className="ordermanager-card">
            <div className="ordermanager-card-header">Pending Orders</div>
            <div className="ordermanager-card-body">
              <h2 style={{ color: '#1976d2', margin: 0 }}>{stats.pendingOrders}</h2>
            </div>
          </div>
          
          <div className="ordermanager-card">
            <div className="ordermanager-card-header">Revenue</div>
            <div className="ordermanager-card-body">
              <h2 style={{ color: '#2e7d32', margin: 0 }}>Rs. {stats.totalRevenue}</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}