import React, { useState } from 'react'
import './AssignRoles.css';

export default function AssignRoles() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    address: '',
    role: 'user',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Add logic to create user and assign role
    alert(`User Created!\nName: ${form.username}\nEmail: ${form.email}\nRole: ${form.role}\nAddress: ${form.address}`);
    setForm({ username: '', email: '', password: '', address: '', role: 'user' });
  };

  return (
    <div className="assign-roles-container" style={{ marginLeft: '25vw' }}>
      <h1>Assign Roles</h1>
      <p>This section will allow you to assign roles to users.</p>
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
            <option value="user">Order Manager</option>
            <option value="admin">Inventory Manager</option>
            <option value="superadmin">Delivery Manager</option>
          </select>
        </div>
        <button type="submit" className="assign-btn">Create User Account</button>
      </form>
    </div>
  );
}
