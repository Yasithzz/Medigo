import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import OrdermanagerNavbar from '../../Components/OrdermanagerNavbar';
import OrderManagerEditProfile from './OrderManagerEditprofile';
import ResetPassword from '../../Components/ResetPassword';
import OrderManagerNotification from './OrderManagerNotification';
import OrderManagerShowOrders from './OrderManagerShowOrders';
import OrderHome from './OrderHome';

export default function OrderManagerDashboard() {
  return (
    <div className="ordermanager-dashboard">
      <OrdermanagerNavbar />
      <div className="ordermanager-dashboard-content">
        <Routes>
          <Route path="/" element={<OrderHome />} />
          <Route path="/notifications" element={<OrderManagerNotification />} />
          <Route path="/editprofile" element={<OrderManagerEditProfile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/orders" element={<OrderManagerShowOrders />} />
        </Routes>
      </div>
    </div>
  );
}
