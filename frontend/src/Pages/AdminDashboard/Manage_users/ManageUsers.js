import React, { useState, useEffect } from 'react';
import './ManageUsers.css';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const roles = [
    { value: '', label: 'All Roles' },
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'delivery_manager', label: 'Delivery Manager' },
    { value: 'inventory_manager', label: 'Inventory Manager' },
    { value: 'order_manager', label: 'Order Manager' },
    { value: 'customer', label: 'Customer' }
  ];

  const roleColors = {
    'super_admin': '#d32f2f',
    'delivery_manager': '#ff6b35',
    'inventory_manager': '#9c27b0',
    'order_manager': '#2e7d32',
    'customer': '#1976d2'
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (roleFilter) params.append('role', roleFilter);

      const response = await fetch(`http://localhost/Medigo/backend/api/Admin/manageUsers.php?${params}`);
      const data = await response.json();

      if (data.status === 'success') {
        setUsers(data.data);
        setError('');
      } else {
        setError('Failed to fetch users');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, roleFilter, refreshTrigger]);

  // View user details
  const viewUserDetails = async (userId) => {
    try {
      const response = await fetch('http://localhost/Medigo/backend/api/Admin/manageUsers.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_user_details',
          user_id: userId
        })
      });

      const data = await response.json();
      if (data.status === 'success') {
        setSelectedUser(data.data);
        setShowModal(true);
      } else {
        setError('Failed to fetch user details');
      }
    } catch (err) {
      setError('Failed to fetch user details');
    }
  };

  // Edit user
  const editUser = (user) => {
    setSelectedUser({ ...user });
    setShowEditModal(true);
  };

  // Update user
  const updateUser = async (updatedUser) => {
    try {
      const response = await fetch('http://localhost/Medigo/backend/api/Admin/manageUsers.php', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });

      const data = await response.json();
      if (data.status === 'success') {
        setShowEditModal(false);
        setRefreshTrigger(prev => prev + 1);
        setError('');
      } else {
        setError(data.message || 'Failed to update user');
      }
    } catch (err) {
      setError('Failed to update user');
    }
  };

  // Delete user
  const deleteUser = async (userId) => {
    try {
      const response = await fetch('http://localhost/Medigo/backend/api/Admin/manageUsers.php', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId })
      });

      const data = await response.json();
      if (data.status === 'success') {
        setShowDeleteModal(false);
        setRefreshTrigger(prev => prev + 1);
        setError('');
      } else {
        setError(data.message || 'Failed to delete user');
      }
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const confirmDelete = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const getRoleLabel = (role) => {
    const roleObj = roles.find(r => r.value === role);
    return roleObj ? roleObj.label : role;
  };

  return (
    <div className="manage-users-container">
      <div className="manage-users-header">
        <h1>Manage Users</h1>
        <p>View, search, and manage user accounts with role-based access control</p>
      </div>

      {error && (
        <div className="error-alert">
          <span className="error-icon">⚠️</span>
          {error}
          <button onClick={() => setError('')} className="error-close">×</button>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="users-controls">
        <div className="search-section">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>

        <div className="filter-section">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="role-filter"
          >
            {roles.map(role => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        <div className="results-info">
          Total Users: <span className="user-count">{users.length}</span>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading users...</p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="no-users">
                    No users found matching your criteria
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.user_id} className="user-row">
                    <td className="user-id">#{user.user_id}</td>
                    <td className="user-name">{user.name}</td>
                    <td className="user-email">{user.email}</td>
                    <td className="user-role">
                      <span 
                        className="role-badge"
                        style={{ backgroundColor: roleColors[user.role] }}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="user-phone">{user.tel_no || 'N/A'}</td>
                    <td className="user-created">{user.created_at}</td>
                    <td className="user-actions">
                      <button 
                        onClick={() => viewUserDetails(user.user_id)}
                        className="action-btn view-btn"
                        title="View Details"
                      >
                        👁️
                      </button>
                      <button 
                        onClick={() => editUser(user)}
                        className="action-btn edit-btn"
                        title="Edit User"
                      >
                        ✏️
                      </button>
                      {user.role !== 'super_admin' && (
                        <button 
                          onClick={() => confirmDelete(user)}
                          className="action-btn delete-btn"
                          title="Delete User"
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              <div className="user-detail-grid">
                <div className="detail-item">
                  <label>User ID:</label>
                  <span>#{selectedUser.user_id}</span>
                </div>
                <div className="detail-item">
                  <label>Full Name:</label>
                  <span>{selectedUser.name}</span>
                </div>
                <div className="detail-item">
                  <label>Email Address:</label>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="detail-item">
                  <label>Role:</label>
                  <span 
                    className="role-badge"
                    style={{ backgroundColor: roleColors[selectedUser.role] }}
                  >
                    {getRoleLabel(selectedUser.role)}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Phone Number:</label>
                  <span>{selectedUser.tel_no || 'Not provided'}</span>
                </div>
                <div className="detail-item">
                  <label>Address:</label>
                  <span>{selectedUser.address || 'Not provided'}</span>
                </div>
                <div className="detail-item">
                  <label>Account Created:</label>
                  <span>{selectedUser.created_at}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                Close
              </button>
              <button 
                onClick={() => {
                  setShowModal(false);
                  editUser(selectedUser);
                }} 
                className="btn-primary"
              >
                Edit User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <EditUserModal
          user={selectedUser}
          roles={roles}
          onSave={updateUser}
          onCancel={() => setShowEditModal(false)}
          onError={setError}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirm Deletion</h2>
              <button onClick={() => setShowDeleteModal(false)} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              <div className="warning-icon">⚠️</div>
              <p>Are you sure you want to delete this user account?</p>
              <div className="user-summary">
                <strong>{selectedUser.name}</strong> ({selectedUser.email})
                <br />
                <span className="role-badge" style={{ backgroundColor: roleColors[selectedUser.role] }}>
                  {getRoleLabel(selectedUser.role)}
                </span>
              </div>
              <p className="warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button 
                onClick={() => deleteUser(selectedUser.user_id)} 
                className="btn-danger"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Edit User Modal Component
function EditUserModal({ user, roles, onSave, onCancel, onError }) {
  const [formData, setFormData] = useState({ ...user });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate phone number
    if (formData.tel_no && !/^\d{10}$/.test(formData.tel_no)) {
      onError('Phone number must be exactly 10 digits');
      setLoading(false);
      return;
    }

    await onSave(formData);
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit User</h2>
          <button onClick={onCancel} className="modal-close">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  {roles.filter(r => r.value !== '').map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="tel_no"
                  value={formData.tel_no}
                  onChange={handleChange}
                  placeholder="10 digits"
                />
              </div>
              <div className="form-group full-width">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}