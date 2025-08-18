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
          {/* Removed routes for deleted pages:
         
          <Route path="/Services" element={<Services />} />
          <Route path="/Aboutus" element={<Aboutus />} />
          <Route path="/Contact" element={<Contact />} />
          */}
           <Route path="/Productview" element={<Productview />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Routes */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute requiredRole="super_admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/delivery-manager/*" 
            element={
              <ProtectedRoute requiredRole="delivery_manager">
                <DeliveryManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/order-manager/*" 
            element={
              <ProtectedRoute requiredRole="order_manager">
                <OrderManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/inventory-manager/*" 
            element={
              <ProtectedRoute requiredRole="inventory_manager">
                <InventoryManagerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer/*" 
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;