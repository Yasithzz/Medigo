import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DeliveryManagerNavbar from '../../Components/DeliveryManagerNavbar';
import DeliveryManagerEditProfile from './DeliveryManagerEditprofile';
import ResetPassword from '../../Components/ResetPassword';
import DeliverymanagerHome from './DeliverymanagerHome';
import DeliveredOrders from './DeliveredOrders';
import DeliveryManagerNotification from './DeliveryManagerNotification';
import './Deliverymanagerdashboard.css';

export default function DeliveryManagerDashboard() {
  return (
    <div className="deliverymanager-dashboard">
      <DeliveryManagerNavbar />
      <div className="deliverymanager-dashboard-content">
        <Routes>
          <Route path="/" element={<DeliverymanagerHome />} />
          <Route path="/editprofile" element={<DeliveryManagerEditProfile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/delivered-orders" element={<DeliveredOrders />} />
          <Route path="/notifications" element={<DeliveryManagerNotification />} />
        </Routes>
      </div>
    </div>
  );
}