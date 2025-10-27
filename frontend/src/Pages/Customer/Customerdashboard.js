import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CustomerNavbar from '../../Components/CustomerNavbar';
import CustomerEditProfile from './CustomerEditProfile';
import CustomerHome from './CustomerHome';
import ResetPassword from '../../Components/ResetPassword';
import './Customerdashboard.css';

import ShowProduct from './ShowProduct';
import Cart from './Cart';
import Notifications from './Notifications';
import Orders from './Orders';

export default function CustomerDashboard() {
  return (
    <div className="customer-dashboard">
      <CustomerNavbar />
      <div className="customer-dashboard-content">
        <Routes>
          <Route path="/" element={<CustomerHome />} />
          <Route path="/products" element={<ShowProduct />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/editprofile" element={<CustomerEditProfile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </div>
    </div>
  );
}
