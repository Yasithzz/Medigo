import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CustomerNavbar from '../../Components/CustomerNavbar';
import CustomerEditProfile from './CustomerEditProfile';
import ResetPassword from '../../Components/ResetPassword';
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
          <Route path="/editprofile" element={<CustomerEditProfile />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </div>
    </div>
  );
}

// Updated placeholder components
function CustomerHome() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Customer Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>My Orders</h3>
          <p>View and track your orders</p>
        </div>
        <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>Products</h3>
          <p>Browse available products</p>
        </div>
        <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>Track Order</h3>
          <p>Track your current orders</p>
        </div>
        <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #e74c3c' }}>
          <h3 style={{ color: '#e74c3c' }}>Profile</h3>
          <p>Manage your profile settings</p>
        </div>
      </div>
    </div>
  );
}

function CustomerOrders() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#e74c3c', marginBottom: '20px' }}>My Orders</h2>
      <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', border: '1px solid #e74c3c' }}>
        <p>Orders management interface here.</p>
        <p>Features to include:</p>
        <ul>
          <li>View order history</li>
          <li>Track current orders</li>
          <li>Reorder previous items</li>
          <li>Order status updates</li>
          <li>Invoice downloads</li>
        </ul>
      </div>
    </div>
  );
}

function CustomerProducts() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#e74c3c', marginBottom: '20px' }}>Products</h2>
      <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', border: '1px solid #e74c3c' }}>
        <p>Products catalog interface here.</p>
        <p>Features to include:</p>
        <ul>
          <li>Browse product catalog</li>
          <li>Search and filter products</li>
          <li>Add products to cart</li>
          <li>View product details</li>
          <li>Compare products</li>
        </ul>
      </div>
    </div>
  );
}

function TrackOrder() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#e74c3c', marginBottom: '20px' }}>Track Order</h2>
      <div style={{ background: '#ffeef0', padding: '20px', borderRadius: '8px', border: '1px solid #e74c3c' }}>
        <p>Order tracking interface here.</p>
        <p>Features to include:</p>
        <ul>
          <li>Real-time order tracking</li>
          <li>Delivery status updates</li>
          <li>Estimated delivery time</li>
          <li>Delivery route map</li>
          <li>Contact delivery person</li>
        </ul>
      </div>
    </div>
  );
}