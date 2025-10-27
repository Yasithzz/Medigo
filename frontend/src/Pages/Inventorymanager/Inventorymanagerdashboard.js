import React from 'react';
import { Routes, Route } from 'react-router-dom';
import InventoryManagerNavbar from '../../Components/InventoryManagerNavbar';
import InventoryManagerEditProfile from './InventoryManagerEditprofile';
import ResetPassword from '../../Components/ResetPassword';
import InventoryHome from './InventoryHome';
import InventoryShow from './InventoryShow';
import ManageProduct from './ManageProducts/ManageProduct';
import OrderAlert from './OrderAlert';
import Reports from './Reports';
import './Inventorymanagerdashboard.css';

export default function InventoryManagerDashboard() {
  return (
    <div className="inventorymanager-dashboard">
      <InventoryManagerNavbar />
      <div className="inventorymanager-dashboard-content">
        <Routes>
          <Route path="/" element={<InventoryHome />} />
          <Route path="/products" element={<InventoryShow />} />
          <Route path="/stock" element={<ManageProduct />} />
          <Route path="/stock/:id" element={<ManageProduct />} />
          <Route path="/alerts" element={<OrderAlert />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/editprofile" element={<InventoryManagerEditProfile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </div>
    </div>
  );
}