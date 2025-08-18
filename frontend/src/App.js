import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Pages/Home/Home';
import Productview from './Pages/Home/Productview';
import Login from './Pages/Login/Login';
import SignUp from './Pages/Login/Signup';
import AdminDashboard from './Pages/AdminDashboard/AdminDashboard';
import DeliveryManagerDashboard from './Pages/DeliveryManager/Deliverymanagerdashboard';
import OrderManagerDashboard from './Pages/OrderManager/Ordermanagerdashboard';
import InventoryManagerDashboard from './Pages/Inventorymanager/Inventorymanagerdashboard';
import CustomerDashboard from './Pages/Customer/Customerdashboard';
import ProtectedRoute from './Components/ProtectedRoute';
import ForgotPassword from './Pages/Login/ForgotPassword';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/Productview" element={<Productview />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Routes - CORRECTED PATHS TO MATCH SIDEBAR EXPECTATIONS */}
          <Route 
            path="/admin-dashboard/*" 
            element={
              <ProtectedRoute requiredRole="super_admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/delivery-dashboard/*" 
            element={
              <ProtectedRoute requiredRole="delivery_manager">
                <DeliveryManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/inventory-dashboard/*" 
            element={
              <ProtectedRoute requiredRole="inventory_manager">
                <InventoryManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/order-dashboard/*" 
            element={
              <ProtectedRoute requiredRole="order_manager">
                <OrderManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer-dashboard/*" 
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Fallback route for unmatched paths */}
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;