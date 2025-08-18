import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole }) => {
  const userRole = localStorage.getItem('userRole');
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const loginToken = localStorage.getItem('login_token');

  // Check if user is logged in
  if (!isLoggedIn || !loginToken) {
    console.log('User not logged in, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  if (requiredRole && userRole !== requiredRole) {
    console.log(`Access denied. Required: ${requiredRole}, User has: ${userRole}`);
    // Redirect to their appropriate dashboard or home
    const roleRoutes = {
      'super_admin': '/admin-dashboard',
      'delivery_manager': '/delivery-dashboard',
      'inventory_manager': '/inventory-dashboard',
      'order_manager': '/order-dashboard',
      'customer': '/customer-dashboard'
    };
    
    const userDashboard = roleRoutes[userRole];
    return <Navigate to={userDashboard || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;