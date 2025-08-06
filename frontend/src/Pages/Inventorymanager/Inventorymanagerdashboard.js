import React from 'react';
import { Routes, Route } from 'react-router-dom';
import InventoryManagerNavbar from '../../Components/InventoryManagerNavbar';
import './Inventorymanagerdashboard.css';

export default function InventoryManagerDashboard() {
  return (
    <div className="inventory-dashboard">
      <InventoryManagerNavbar />
      <div className="inventory-dashboard-content">
        <Routes>
          <Route path="/" element={<InventoryHome />} />
          <Route path="/products" element={<ProductManagement />} />
          <Route path="/stock" element={<StockManagement />} />
          <Route path="/reports" element={<InventoryReports />} />
          <Route path="/alerts" element={<StockAlerts />} />
        </Routes>
      </div>
    </div>
  );
}

// Placeholder components
function InventoryHome() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Inventory Manager Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #f57c00' }}>
          <h3 style={{ color: '#f57c00' }}>Products</h3>
          <p>Manage product inventory</p>
        </div>
        <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #f57c00' }}>
          <h3 style={{ color: '#f57c00' }}>Stock Levels</h3>
          <p>Monitor stock levels</p>
        </div>
        <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #f57c00' }}>
          <h3 style={{ color: '#f57c00' }}>Reports</h3>
          <p>Generate inventory reports</p>
        </div>
        <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', textAlign: 'center', border: '1px solid #f57c00' }}>
          <h3 style={{ color: '#f57c00' }}>Stock Alerts</h3>
          <p>Monitor low stock alerts</p>
        </div>
      </div>
    </div>
  );
}

function ProductManagement() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#f57c00', marginBottom: '20px' }}>Product Management</h2>
      <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', border: '1px solid #f57c00' }}>
        <p>Product management interface here.</p>
        <p>Features to include:</p>
        <ul>
          <li>Add new products</li>
          <li>Edit existing products</li>
          <li>Delete products</li>
          <li>View product details</li>
          <li>Manage product categories</li>
        </ul>
      </div>
    </div>
  );
}

function StockManagement() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#f57c00', marginBottom: '20px' }}>Stock Management</h2>
      <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', border: '1px solid #f57c00' }}>
        <p>Stock management interface here.</p>
        <p>Features to include:</p>
        <ul>
          <li>Update stock quantities</li>
          <li>Track stock movements</li>
          <li>Set reorder points</li>
          <li>Manage stock locations</li>
          <li>Stock adjustment history</li>
        </ul>
      </div>
    </div>
  );
}

function InventoryReports() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#f57c00', marginBottom: '20px' }}>Inventory Reports</h2>
      <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', border: '1px solid #f57c00' }}>
        <p>Reports interface here.</p>
        <p>Available reports:</p>
        <ul>
          <li>Stock level reports</li>
          <li>Product movement reports</li>
          <li>Low stock alerts</li>
          <li>Supplier performance</li>
          <li>Inventory valuation</li>
        </ul>
      </div>
    </div>
  );
}

function StockAlerts() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: '#f57c00', marginBottom: '20px' }}>Stock Alerts</h2>
      <div style={{ background: '#fff3e0', padding: '20px', borderRadius: '8px', border: '1px solid #f57c00' }}>
        <p>Stock alerts interface here.</p>
        <p>Alert types:</p>
        <ul>
          <li>Low stock warnings</li>
          <li>Out of stock alerts</li>
          <li>Overstock notifications</li>
          <li>Expiry date alerts</li>
          <li>Custom threshold alerts</li>
        </ul>
      </div>
    </div>
  );
}