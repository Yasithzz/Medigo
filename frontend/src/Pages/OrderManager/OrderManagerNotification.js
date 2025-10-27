import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './OrderManagerNotification.css';

export default function OrderManagerNotification() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      setError('Please login to view notifications.');
      setLoading(false);
      return;
    }
    fetchNotifications();
  }, [userId]);

  const fetchNotifications = () => {
    fetch(`http://localhost/medigo/backend/api/getNotifications.php?user_id=${userId}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setNotifications(data.notifications || []);
        } else {
          setError(data.message || 'Failed to fetch notifications.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Server error.');
        setLoading(false);
      });
  };

  const handleReadAll = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`http://localhost/medigo/backend/api/readAllNotifications.php?user_id=${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      const result = await response.json();
      if (result.status === 'success' || response.ok) {
        // Refresh notifications after marking as read
        fetchNotifications();
        // Dispatch event to notify navbar of notification update
        window.dispatchEvent(new CustomEvent('notificationsUpdate'));
        
        // Navigate to OrderManager Dashboard (OrderHome)
        navigate('/order-dashboard/');
      } else {
        throw new Error(result.message || 'Failed to mark notifications as read');
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      alert('Failed to mark notifications as read. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="ordermanager-notifications-root">
        <div className="ordermanager-notifications-container">
          <div className="loading-message">Loading notifications...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ordermanager-notifications-root">
        <div className="ordermanager-notifications-container">
          <div className="error-message">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="ordermanager-notifications-root">
      <section className="ordermanager-notifications-section">
        <div className="ordermanager-notifications-container">
          <h2 className="ordermanager-notifications-title">Notifications</h2>
          <button className="ordermanager-notifications-readall-btn" onClick={handleReadAll}>
            Read All
          </button>
          {!loading && !error && notifications.length === 0 && (
            <div>No notifications found.</div>
          )}
          {!loading && !error && notifications.length > 0 && (
            <ul className="ordermanager-notifications-list">
              {notifications.map(note => (
                <li key={note.notification_id} className="ordermanager-notification-item">
                  <div className="notification-message">{note.message}</div>
                  <div className="notification-date">{note.sent_date}</div>
                  {note.is_read === 0 && (
                    <span className="notification-unread-badge">New</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
