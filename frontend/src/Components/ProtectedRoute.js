import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole }) => {
  const [isAuthorized, setIsAuthorized] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthorization();
  }, [requiredRole]);

  const checkAuthorization = () => {
    const userRole = localStorage.getItem('userRole');
    const userId = localStorage.getItem('userId');
    const loginToken = localStorage.getItem('login_token');

    // Check if user is logged in
    if (!userRole || !userId || !loginToken) {
      setIsAuthorized(false);
      setLoading(false);
      return;
    }

    // Check if user has required role
    if (userRole === requiredRole) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
    }
    
    setLoading(false);
  };

  // Show loading spinner while checking authorization
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#666'
      }}>
        <div>Verifying access...</div>
      </div>
    );
  }

  // Redirect to login if not authorized
  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  // Render protected component if authorized
  return children;
};

export default ProtectedRoute;