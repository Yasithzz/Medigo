import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import ManageUsers from './Manage_users/ManageUsers';
import ManageProducts from './Manage_products/ManageProducts';
import ViewOrders from './View_orders/ViewOrders';
import ViewSales from './View_sales/ViewSales';
import AssignRoles from './Assign_roles/AssignRoles';
import ViewFeedback from './ViewFeedback'; // NEW: Import ViewFeedback component
import EditProfile from '../../Components/EditProfile';
import AdminNavbar from '../../Components/AdminNavbar';
import './AdminDashboard.css';
import Adminview from './Adminview';
import ResetPassword from '../../Components/ResetPassword';

export default function AdminDashboard() {
  return (
    <div className="admin-dashboard-layout">
      {/* 1. Navbar */}
      <AdminNavbar/>
      
      {/* 2. Sidebar */}
      <AdminSidebar/>
      
      {/* 3. Content Area */}
      <div className="admin-dashboard-content">
        <Routes>
          <Route path="/" element={<Adminview />} />
          <Route path="manageusers" element={<ManageUsers />} />
          <Route path="products" element={<ManageProducts />} />
          <Route path="orders" element={<ViewOrders />} />
          <Route path="sales" element={<ViewSales />} />
          <Route path="roles" element={<AssignRoles />} />
          <Route path="feedback" element={<ViewFeedback />} /> {/* NEW: Customer Feedback route */}
          <Route path="editprofile" element={<EditProfile userRole="super_admin" />} />
          <Route path="reset-password" element={<ResetPassword/>} />
        </Routes>
      </div>
    </div>
  );
}