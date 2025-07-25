import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './AdminSidebar.css';

export default function AdminSidebar() {
  const location = useLocation();

  // Always set the container to have sidebar open state
  useEffect(() => {
    const container = document.querySelector('.adminview-container');
    const assignRolesWrapper = document.querySelector('.assign-roles-wrapper');
    
    if (container) {
      container.classList.add('sidebar-open');
      container.classList.remove('sidebar-closed');
    }
    
    // Also adjust assign roles wrapper if it exists
    if (assignRolesWrapper) {
      assignRolesWrapper.classList.add('sidebar-open');
      assignRolesWrapper.classList.remove('sidebar-closed');
    }
    
    // Apply to any other page containers
    const allPageContainers = document.querySelectorAll('.page-container, .container, .main-content');
    allPageContainers.forEach(container => {
      container.classList.add('sidebar-open');
      container.classList.remove('sidebar-closed');
    });
  }, []);

  // Function to determine if a link is active
  const isActiveLink = (path) => {
    if (path === '/admin-dashboard' && location.pathname === '/admin-dashboard') {
      return true;
    }
    if (path !== '/admin-dashboard' && location.pathname.includes(path.split('/').pop())) {
      return true;
    }
    return false;
  };

  // Function to get the appropriate CSS class for each link
  const getLinkClass = (path) => {
    const baseClass = 'admin-sidebar-link';
    if (isActiveLink(path)) {
      return `${baseClass} active-link`;
    }
    return baseClass;
  };

  return (
    <>
      <div className="admin-sidebar open">
        <div className="admin-sidebar-header-container">
          <div className="admin-logo">
            <div className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="currentColor"/>
                <path d="M19.5 14.5L20.5 17.5L23.5 18.5L20.5 19.5L19.5 22.5L18.5 19.5L15.5 18.5L18.5 17.5L19.5 14.5Z" fill="currentColor"/>
                <path d="M4.5 5.5L5.5 8.5L8.5 9.5L5.5 10.5L4.5 13.5L3.5 10.5L0.5 9.5L3.5 8.5L4.5 5.5Z" fill="currentColor"/>
              </svg>
            </div>
            <div className="logo-text">
              <h3 className="admin-sidebar-header">Medigo Admin</h3>
              <span className="admin-subtitle">Dashboard</span>
            </div>
          </div>
        </div>
        
        <ul className="admin-sidebar-nav">
          <li>
            <Link 
              className={getLinkClass('/admin-dashboard')} 
              to="/admin-dashboard"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">Dashboard</span>
            </Link>
          </li>
          <li>
            <Link 
              className={getLinkClass('/admin-dashboard/manageusers')} 
              to="/admin-dashboard/manageusers"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 7c0-2.21-1.79-4-4-4S8 4.79 8 7s1.79 4 4 4 4-1.79 4-4zm4 6v3h-3.5l-2.1 2.1L12 16h-1v-2h-1v2h-2v3H4v-3c0-2.66 5.33-4 8-4 .7 0 1.38.06 2.04.17" fill="currentColor"/>
                  <path d="M24 16h-3v-3h-2v3h-3v2h3v3h2v-3h3v-2z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">User Management</span>
            </Link>
          </li>
          <li>
            <Link 
              className={getLinkClass('/admin-dashboard/products')} 
              to="/admin-dashboard/products"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.5 13.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5-1.5.67-1.5 1.5zM12 3L7.11 7.89c-.55.55-.55 1.44 0 1.99L11 13.77V20l5-2v-6.23l3.89-3.89c.55-.55.55-1.44 0-1.99L12 3z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">Product Catalog</span>
            </Link>
          </li>


          <li>
            <Link 
              className={getLinkClass('/admin-dashboard/orders')} 
              to="/admin-dashboard/orders"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1ZM10 6a2 2 0 0 1 4 0v1h-4V6Zm8 13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v10Z" fill="currentColor"/>
                  <path d="M9 13h6a1 1 0 0 0 0-2H9a1 1 0 0 0 0 2Z" fill="currentColor"/>
                  <path d="M9 16h6a1 1 0 0 0 0-2H9a1 1 0 0 0 0 2Z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">Order Management</span>
            </Link>
          </li>
          <li>
            <Link 
              className={getLinkClass('/admin-dashboard/sales')} 
              to="/admin-dashboard/sales"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">Sales Analytics</span>
            </Link>
          </li>
          <li>
            <Link 
              className={getLinkClass('/admin-dashboard/roles')} 
              to="/admin-dashboard/roles"
            >
              <span className="nav-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C13.4,7 14.8,8.6 14.8,10V11.5C14.8,12.6 13.9,13.5 12.8,13.5H11.2C10.1,13.5 9.2,12.6 9.2,11.5V10C9.2,8.6 10.6,7 12,7M12,8.2C11.2,8.2 10.4,8.7 10.4,10V11.3H13.6V10C13.6,8.7 12.8,8.2 12,8.2Z" fill="currentColor"/>
                </svg>
              </span>
              <span className="nav-text">Access Control</span>
            </Link>
          </li>
        </ul>

        <div className="sidebar-footer">
          <div className="admin-info">
            <div className="admin-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
              </svg>
            </div>
            <div className="admin-details">
              <span className="admin-name">Super Admin</span>
              <span className="admin-status">Online</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}