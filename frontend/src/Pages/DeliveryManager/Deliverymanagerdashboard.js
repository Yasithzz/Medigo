import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DeliveryManagerNavbar from '../../Components/DeliveryManagerNavbar';
import DeliveryManagerEditProfile from './DeliveryManagerEditprofile';
import './Deliverymanagerdashboard.css';
import ResetPassword from '../../Components/ResetPassword';

// Temporary placeholder components
const DeliveryManagerView = () => (
  <div className="deliverymanager-page-wrapper">
    <div className="deliverymanager-page-container">
      <h1>Delivery Manager Dashboard</h1>
      <p>Welcome to the Delivery Manager Dashboard.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="deliverymanager-card">
          <div className="deliverymanager-card-header">Active Deliveries</div>
          <div className="deliverymanager-card-body">
            <h2 style={{ color: '#f57c00', margin: 0 }}>24</h2>
          </div>
        </div>
        
        <div className="deliverymanager-card">
          <div className="deliverymanager-card-header">Completed Today</div>
          <div className="deliverymanager-card-body">
            <h2 style={{ color: '#4caf50', margin: 0 }}>12</h2>
          </div>
        </div>
        
        <div className="deliverymanager-card">
          <div className="deliverymanager-card-header">Pending Pickups</div>
          <div className="deliverymanager-card-body">
            <h2 style={{ color: '#2196f3', margin: 0 }}>8</h2>
          </div>
        </div>
        
        <div className="deliverymanager-card">
          <div className="deliverymanager-card-header">Total Distance</div>
          <div className="deliverymanager-card-body">
            <h2 style={{ color: '#9c27b0', margin: 0 }}>156 km</h2>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DeliveriesView = () => (
  <div className="deliverymanager-page-wrapper">
    <div className="deliverymanager-page-container">
      <h1>Deliveries Management</h1>
      <p>Manage all delivery operations and tracking.</p>
      
      <div className="deliverymanager-card">
        <div className="deliverymanager-card-header">Delivery Operations</div>
        <div className="deliverymanager-card-body">
          <p>Delivery management features will be implemented here.</p>
          <ul>
            <li>View active deliveries</li>
            <li>Assign delivery personnel</li>
            <li>Track delivery status</li>
            <li>Manage delivery schedules</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

const RoutesView = () => (
  <div className="deliverymanager-page-wrapper">
    <div className="deliverymanager-page-container">
      <h1>Route Management</h1>
      <p>Optimize delivery routes and manage logistics.</p>
      
      <div className="deliverymanager-card">
        <div className="deliverymanager-card-header">Route Planning</div>
        <div className="deliverymanager-card-body">
          <p>Route management features will be implemented here.</p>
          <ul>
            <li>Plan optimal routes</li>
            <li>Track delivery vehicles</li>
            <li>Manage fuel efficiency</li>
            <li>Handle route changes</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

const TrackingView = () => (
  <div className="deliverymanager-page-wrapper">
    <div className="deliverymanager-page-container">
      <h1>Delivery Tracking</h1>
      <p>Real-time tracking and monitoring of all deliveries.</p>
      
      <div className="deliverymanager-card">
        <div className="deliverymanager-card-header">Live Tracking</div>
        <div className="deliverymanager-card-body">
          <p>Tracking features will be implemented here.</p>
          <ul>
            <li>Real-time GPS tracking</li>
            <li>Delivery status updates</li>
            <li>Customer notifications</li>
            <li>Performance analytics</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

export default function DeliveryManagerDashboard() {
  return (
    <div className="deliverymanager-dashboard">
      <DeliveryManagerNavbar />
      <div className="deliverymanager-dashboard-content">
        <Routes>
          <Route path="/" element={<DeliveryManagerView />} />
          <Route path="/deliveries" element={<DeliveriesView />} />
          <Route path="/routes" element={<RoutesView />} />
          <Route path="/tracking" element={<TrackingView />} />
          <Route path="/editprofile" element={<DeliveryManagerEditProfile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </div>
    </div>
  );
}