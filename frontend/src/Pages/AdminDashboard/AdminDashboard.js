import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import ManageUsers from './ManageUsers';
import ManageProducts from './ManageProducts';
import ViewOrders from './ViewOrders';
import ViewSales from './ViewSales';
import AssignRoles from './AssignRoles';
import './AdminDashboard.css';
import AdminNavbar from '../../Components/AdminNavbar';

export default function AdminDashboard() {
  return (

    <div style={{ flex: 1 }}>
        <AdminNavbar/>
    <div style={{ display: 'flex' }}>
      <AdminSidebar/>
      
        <div style={{ padding: '20px' }}>
          <Routes>
            <Route path="manageusers" element={<ManageUsers />} />
            <Route path="products" element={<ManageProducts />} />
            <Route path="orders" element={<ViewOrders />} />
            <Route path="sales" element={<ViewSales />} />
            <Route path="roles" element={<AssignRoles />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
