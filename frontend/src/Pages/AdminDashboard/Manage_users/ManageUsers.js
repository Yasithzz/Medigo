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
  const [deleteLoading, setDeleteLoading] = useState(false);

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

      const response = await fetch(`http://localhost/medigo/backend/api/Admin/manageUsers.php?${params}`);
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
      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageUsers.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_user_details',
          user_id: parseInt(userId)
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

  // Update user function
  const updateUser = async (updatedUser) => {
    try {
      const payload = {
        user_id: parseInt(updatedUser.user_id),
        name: updatedUser.name.trim(),
        email: updatedUser.email.trim().toLowerCase(),
        role: updatedUser.role,
        tel_no: updatedUser.tel_no || '',
        address: updatedUser.address || ''
      };

      console.log('Updating user with payload:', payload);

      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageUsers.php', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Update response:', data);

      if (data.status === 'success') {
        setShowEditModal(false);
        setRefreshTrigger(prev => prev + 1);
        setError('');
        // Show success message
        setError('');
        setTimeout(() => {
          setError('');
        }, 3000);
      } else {
        setError(data.message || 'Failed to update user');
      }
    } catch (err) {
      console.error('Update error:', err);
      setError('Failed to update user: ' + err.message);
    }
  };

  // Enhanced delete user function with better error handling
  const deleteUser = async (userId) => {
    try {
      setDeleteLoading(true);
      console.log('Deleting user ID:', userId);
      
      const payload = {
        user_id: parseInt(userId)
      };

      const response = await fetch('http://localhost/medigo/backend/api/Admin/manageUsers.php', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Delete response:', data);

      if (data.status === 'success') {
        setShowDeleteModal(false);
        setRefreshTrigger(prev => prev + 1);
        setError('');
        // Show success message briefly
        const tempError = error;
        setError('User deleted successfully!');
        setTimeout(() => {
          setError('');
        }, 3000);
      } else {
        // Handle specific error messages
        if (data.message && data.message.includes('foreign key constraint')) {
          setError('Cannot delete user: This user has related data (notifications, orders, etc.) that must be handled first.');
        } else {
          setError(data.message || 'Failed to delete user');
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
      if (err.message.includes('foreign key constraint')) {
        setError('Cannot delete user: This user has related data that prevents deletion. Please contact an administrator.');
      } else {
        setError('Failed to delete user: ' + err.message);
      }
    } finally {
      setDeleteLoading(false);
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

  // Clear error after some time
  useEffect(() => {
    if (error && !error.includes('success')) {
      const timer = setTimeout(() => {
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return (
    <div className="manage-users-container">
      <div className="manage-users-header">
        <h1>Manage Users</h1>
        <p>View, search, and manage user accounts with role-based access control</p>
      </div>

      {error && (
        <div className={`error-alert ${error.includes('success') ? 'success-alert' : ''}`}>
          <span className="error-icon">{error.includes('success') ? '✅' : '⚠️'}</span>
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
                    <td className="user-created">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="user-actions">
                      <button 
                        onClick={() => viewUserDetails(user.user_id)}
                        className="action-btn view-btn"
                        title="View Details"
                        disabled={loading}
                      >
                        👁️
                      </button>
                      <button 
                        onClick={() => editUser(user)}
                        className="action-btn edit-btn"
                        title="Edit User"
                        disabled={loading}
                      >
                        ✏️
                      </button>
                      {user.role !== 'super_admin' && (
                        <button 
                          onClick={() => confirmDelete(user)}
                          className="action-btn delete-btn"
                          title="Delete User"
                          disabled={loading || deleteLoading}
                        >
                          {deleteLoading && selectedUser?.user_id === user.user_id ? '⏳' : '🗑️'}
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
                  <span>{selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleString() : 'Not available'}</span>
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

      {/* Enhanced Delete Confirmation Modal */}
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
              <div className="warning-text">
                <p><strong>Warning:</strong> This action cannot be undone.</p>
                <p>This will permanently delete:</p>
                <ul>
                  <li>User account and profile data</li>
                  <li>All notifications for this user</li>
                  <li>Order history and related data</li>
                  <li>Shopping cart items</li>
                  <li>Password reset tokens</li>
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowDeleteModal(false)} 
                className="btn-secondary"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteUser(selectedUser.user_id)} 
                className="btn-danger"
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <span className="loading-spinner-small"></span>
                    Deleting...
                  </>
                ) : (
                  'Delete User'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Enhanced Edit User Modal Component
function EditUserModal({ user, roles, onSave, onCancel, onError }) {
  const [formData, setFormData] = useState({ 
    user_id: user.user_id,
    name: user.name || '',
    email: user.email || '',
    role: user.role || '',
    tel_no: user.tel_no || '',
    address: user.address || ''
  });
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.role) {
      errors.role = 'Role is required';
    }

    if (formData.tel_no && !/^\d{10}$/.test(formData.tel_no)) {
      errors.tel_no = 'Phone number must be exactly 10 digits';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      console.log('Submitting form data:', formData);
      await onSave(formData);
    } catch (error) {
      onError('Failed to update user: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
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
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  className={formErrors.name ? 'error' : ''}
                />
                {formErrors.name && <span className="field-error">{formErrors.name}</span>}
              </div>
              
              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                  className={formErrors.email ? 'error' : ''}
                />
                {formErrors.email && <span className="field-error">{formErrors.email}</span>}
              </div>
              
              <div className="form-group">
                <label>Role *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className={formErrors.role ? 'error' : ''}
                >
                  <option value="">Select Role</option>
                  {roles.filter(r => r.value !== '').map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
                {formErrors.role && <span className="field-error">{formErrors.role}</span>}
              </div>
              
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="tel_no"
                  value={formData.tel_no}
                  onChange={handleChange}
                  placeholder="10 digits (optional)"
                  maxLength="10"
                  className={formErrors.tel_no ? 'error' : ''}
                />
                {formErrors.tel_no && <span className="field-error">{formErrors.tel_no}</span>}
              </div>
              
              <div className="form-group full-width">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter address (optional)"
                  maxLength="255"
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button 
              type="button" 
              onClick={onCancel} 
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner-small"></span>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}