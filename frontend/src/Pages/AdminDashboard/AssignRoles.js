import React, { useState } from 'react';
import './AssignRoles.css';

export default function AssignRoles() {
  // Mapping for display labels
  const roleLabels = {
    order_manager: 'Order Manager',
    inventory_manager: 'Inventory Manager',
    delivery_manager: 'Delivery Manager'
  };
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    address: '',
    role: 'order_manager',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const dataToSend = {
      name: form.username,
      email: form.email,
      password: form.password,
      address: form.address,
      role: form.role
    };

    fetch('http://localhost:8000/api/Login/assignroles.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dataToSend)
    })
      .then(async res => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error('HTTP ' + res.status + ': ' + text);
        }
        return res.json();
      })
      .then(result => {
        alert(result.message);
        setForm({ username: '', email: '', password: '', address: '', role: 'order_manager' });
      })
      .catch(err => {
        alert('Error: ' + err.message);
      });
  };

  return (
    <div className="assign-roles-container" style={{ marginLeft: '25vw' }}>
      <h1>Assign Roles</h1>
      <p>This section will allow you to assign roles to users.</p>
      <div style={{ marginBottom: '1em', fontWeight: 'bold' }}>
        Selected Role: {roleLabels[form.role]}
      </div>
      <form className="assign-roles-form" onSubmit={handleSubmit}>
        <div className="assign-field">
          <label htmlFor="username">User Name</label>
          <input type="text" id="username" name="username" value={form.username} onChange={handleChange} required />
        </div>
        <div className="assign-field">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="assign-field">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" value={form.password} onChange={handleChange} required />
        </div>
        <div className="assign-field">
          <label htmlFor="address">Address</label>
          <input type="text" id="address" name="address" value={form.address} onChange={handleChange} required />
        </div>
        <div className="assign-field">
          <label htmlFor="role">Role</label>
          <select id="role" name="role" value={form.role} onChange={handleChange} required>
            <option value="order_manager">Order Manager</option>
            <option value="inventory_manager">Inventory Manager</option>
            <option value="delivery_manager">Delivery Manager</option>
          </select>
        </div>
        <button type="submit" className="assign-btn">Create User Account</button>
      </form>
    </div>
  );
}
