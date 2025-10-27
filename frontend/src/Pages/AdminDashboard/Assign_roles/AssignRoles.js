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
    confirmPassword: '',
    address: '',
    tel_no: '',
    role: 'order_manager',
  });
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);

  const checkPasswordStrength = (password) => {
    const criteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    const score = Object.values(criteria).filter(Boolean).length;
    
    // Calculate percentage based on criteria met
    const percentage = (score / 5) * 100;
    
    if (score === 0) return { 
      text: 'Very Weak', 
      color: '#ff0000', 
      percentage: 20,
      criteria 
    };
    if (score === 1) return { 
      text: 'Weak', 
      color: '#ff4444', 
      percentage: 40,
      criteria 
    };
    if (score === 2 || score === 3) return { 
      text: 'Medium', 
      color: '#ffaa00', 
      percentage: 60,
      criteria 
    };
    if (score === 4) return { 
      text: 'Strong', 
      color: '#2ecc71', 
      percentage: 80,
      criteria 
    };
    return { 
      text: 'Very Strong', 
      color: '#27ae60', 
      percentage: 100,
      criteria 
    };
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    
    if (e.target.name === 'password') {
      setPasswordStrength(checkPasswordStrength(e.target.value));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Prevent double submission
    if (isSubmitting) {
      return;
    }

    // Validate password
    if (form.password.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }

    const passwordCheck = checkPasswordStrength(form.password);
    if (passwordCheck.text === 'Weak') {
      alert('Password is too weak. Please include a mix of uppercase, lowercase, numbers, and special characters.');
      return;
    }

    // Check if passwords match
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    setIsSubmitting(true);

    const dataToSend = {
      name: form.username,
      email: form.email,
      password: form.password,
      address: form.address,
      tel_no: form.tel_no,
      role: form.role
    };

    fetch('http://localhost/Medigo/backend/api/Admin/assignroles.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dataToSend)
    })
      .then(async res => {
        console.log('Response status:', res.status);
        
        const text = await res.text();
        console.log('Raw response text:', text);
        
        if (!res.ok) {
          throw new Error('HTTP ' + res.status + ': ' + text);
        }
        
        // Try to parse as JSON
        try {
          const jsonData = JSON.parse(text);
          return jsonData;
        } catch (parseError) {
          console.error('JSON parse error:', parseError);
          console.error('Response text that failed to parse:', text);
          throw new Error('Invalid JSON response: ' + text.substring(0, 100));
        }
      })
      .then(result => {
        console.log('Success result:', result);
        
        if (result.message && result.message.includes("User created successfully")) {
          let successMsg;
          if (result.email_sent === true) {
            successMsg = `✅ Success! ${roleLabels[form.role]} account created and credentials sent to email!`;
          } else {
            successMsg = `✅ Success! ${roleLabels[form.role]} account created (email may have failed - check logs)`;
          }
          
          setSuccessMessage(successMsg);
          setShowSuccessPopup(true);
          setForm({ 
            username: '', 
            email: '', 
            password: '', 
            confirmPassword: '', 
            address: '', 
            tel_no: '', 
            role: 'order_manager' 
          });
          
          // Auto-hide popup after 5 seconds
          setTimeout(() => {
            setShowSuccessPopup(false);
          }, 5000);
        } else {
          alert(result.message || 'Account created successfully');
        }
      })
      .catch(err => {
        console.error('Full error details:', err);
        console.error('Error message:', err.message);
        alert('Error: ' + err.message);
      })
      .finally(() => {
        // Re-enable the submit button
        setIsSubmitting(false);
      });
  };

  return (
    <div>
      <br/>
    <div className="assign-roles-wrapper">
      <div className="assign-roles-container">
        {/* Success Popup */}
        {showSuccessPopup && (
          <div className="success-popup-overlay">
            <div className="success-popup">
              <div className="success-popup-content">
                <div className="success-icon">🎉</div>
                <h3>Account Created Successfully!</h3>
                <p>{successMessage}</p>
                <button 
                  className="success-popup-close" 
                  onClick={() => setShowSuccessPopup(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
        
        <h1>Assign Roles</h1>
        <p>This section will allow you to assign roles to users.</p>
        
        {/* Updated Selected Role Display with new CSS class */}
        <div className="selected-role-display">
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
            <input 
              type="password" 
              id="password" 
              name="password" 
              value={form.password} 
              onChange={handleChange} 
              required 
              placeholder="Min. 8 characters with mixed case, numbers & symbols"
            />
            {passwordStrength && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div 
                    className="strength-fill" 
                    style={{ 
                      width: `${passwordStrength.percentage}%`,
                      backgroundColor: passwordStrength.color 
                    }}
                  ></div>
                </div>
                <span style={{ color: passwordStrength.color }}>
                  {passwordStrength.text}
                </span>
              </div>
            )}
            <div className="password-requirements">
              <p>Password must contain:</p>
              <ul>
                <li style={{ color: passwordStrength?.criteria?.length ? '#27ae60' : '#666' }}>
                  {passwordStrength?.criteria?.length ? '✓' : '○'} At least 8 characters
                </li>
                <li style={{ color: passwordStrength?.criteria?.uppercase ? '#27ae60' : '#666' }}>
                  {passwordStrength?.criteria?.uppercase ? '✓' : '○'} Uppercase letter (A-Z)
                </li>
                <li style={{ color: passwordStrength?.criteria?.lowercase ? '#27ae60' : '#666' }}>
                  {passwordStrength?.criteria?.lowercase ? '✓' : '○'} Lowercase letter (a-z)
                </li>
                <li style={{ color: passwordStrength?.criteria?.number ? '#27ae60' : '#666' }}>
                  {passwordStrength?.criteria?.number ? '✓' : '○'} Number (0-9)
                </li>
                <li style={{ color: passwordStrength?.criteria?.special ? '#27ae60' : '#666' }}>
                  {passwordStrength?.criteria?.special ? '✓' : '○'} Special character (!@#$%^&*)
                </li>
              </ul>
            </div>
          </div>
          <div className="assign-field">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input type="password" id="confirmPassword" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          </div>
          <div className="assign-field">
            <label htmlFor="address">Address</label>
            <input type="text" id="address" name="address" value={form.address} onChange={handleChange} required />
          </div>
          <div className="assign-field">
            <label htmlFor="tel_no">Phone Number</label>
            <input type="tel" id="tel_no" name="tel_no" value={form.tel_no} onChange={handleChange} required />
          </div>
          <div className="assign-field">
            <label htmlFor="role">Role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange} required>
              <option value="order_manager">Order Manager</option>
              <option value="inventory_manager">Inventory Manager</option>
              <option value="delivery_manager">Delivery Manager</option>
            </select>
          </div>
          <button 
            type="submit" 
            className="assign-btn"
            disabled={isSubmitting}
            style={{
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? 'not-allowed' : 'pointer'
            }}
          >
            {isSubmitting ? 'Creating Account...' : 'Create User Account'}
          </button>
        </form>
      </div>
    </div>
    </div>
  );
}