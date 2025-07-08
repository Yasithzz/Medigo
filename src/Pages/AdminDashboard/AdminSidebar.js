import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminSidebar.css';

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="admin-sidebar-toggle" onClick={() => setOpen(!open)}>
        {open ? '✖' : '☰'}
      </button>
      <div className={`admin-sidebar${open ? ' open' : ''}`}>
        <div className="admin-sidebar-header-container">
          <h3 className="admin-sidebar-header">Super Admin</h3>
        </div>
        
        <ul className="admin-sidebar-nav">
          <li><Link className="admin-sidebar-link" to="/Admindashboard/ManageUsers" onClick={() => setOpen(false)}>Manage Users</Link></li>
          <li><Link className="admin-sidebar-link" to="/Admindashboard/products" onClick={() => setOpen(false)}>Manage Products</Link></li>
          <li><Link className="admin-sidebar-link" to="/Admindashboard/orders" onClick={() => setOpen(false)}>View Orders</Link></li>
          <li><Link className="admin-sidebar-link" to="/Admindashboard/sales" onClick={() => setOpen(false)}>View Sales</Link></li>
          <li><Link className="admin-sidebar-link" to="/Admindashboard/roles" onClick={() => setOpen(false)}>Assign Roles</Link></li>
        </ul>
      </div>
      {open && <div className="admin-sidebar-backdrop" onClick={() => setOpen(false)}></div>}
    </>
  );
}
