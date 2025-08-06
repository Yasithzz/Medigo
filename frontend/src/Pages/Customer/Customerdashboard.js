import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './Customerdashboard.css';

export default function CustomerDashboard() {
  return (
    <div className="customer-dashboard">
      <CustomerNavbar />
      <div className="customer-dashboard-content">
        <Routes>
          <Route path="/" element={<CustomerHome />} />
          <Route path="/orders" element={<CustomerOrders />} />
          <Route path="/products" element={<CustomerProducts />} />
          <Route path="/profile" element={<CustomerProfile />} />
          <Route path="/track-order" element={<TrackOrder />} />
        </Routes>
      </div>
    </div>
  );
}

// Simple navbar component
function CustomerNavbar() {
  const userName = localStorage.getItem('userName') || 'Customer';
  const userRole = localStorage.getItem('userRole') || 'customer';
  
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #00acc1 0%, #00838f 100%)',
      padding: '12px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: 'white',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
    }}>
      <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
        Medigo <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '12px' }}>Customer</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span>Welcome, {userName}</span>
        <button 
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.2)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

// Placeholder components
function CustomerHome() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Customer Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3>My Orders</h3>
          <p>View your order history</p>
        </div>
        <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3>Products</h3>
          <p>Browse available products</p>
        </div>
        <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3>Track Order</h3>
          <p>Track your current orders</p>
        </div>
      </div>
    </div>
  );
}

function CustomerOrders() {
  return <div style={{ padding: '20px' }}><h2>My Orders</h2><p>Order history will be displayed here.</p></div>;
}

function CustomerProducts() {
  return <div style={{ padding: '20px' }}><h2>Products</h2><p>Product catalog will be displayed here.</p></div>;
}

function CustomerProfile() {
  return <div style={{ padding: '20px' }}><h2>My Profile</h2><p>Profile management will be displayed here.</p></div>;
}

function TrackOrder() {
  return <div style={{ padding: '20px' }}><h2>Track Order</h2><p>Order tracking will be displayed here.</p></div>;
}