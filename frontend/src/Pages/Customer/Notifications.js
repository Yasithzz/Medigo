import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerNavbar from '../../Components/CustomerNavbar';
import './Notifications.css';

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      setError('Please login to view notifications.');
      setLoading(false);
      return;
    }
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
  }, [userId]);

  const handleReadAll = async () => {
    if (!userId) return;
    try {
      await fetch(`http://localhost/medigo/backend/api/readAllNotifications.php?user_id=${userId}`);
      // Refresh notifications after marking as read
      const response = await fetch(`http://localhost/medigo/backend/api/getNotifications.php?user_id=${userId}`);
      const data = await response.json();
      if (data.status === 'success') {
        setNotifications(data.notifications || []);
        // Dispatch event to notify navbar of notification update
        window.dispatchEvent(new CustomEvent('notificationsUpdate'));
        // Navigate to orders page
        navigate('/customer-dashboard/orders');
      }
    } catch {
      alert('Failed to mark notifications as read.');
    }
  };

  return (
    <div className="notifications-root">
      <CustomerNavbar />
      <section className="notifications-section">
        <div className="notifications-container">
          <h2 className="notifications-title">Notifications</h2>
          <button className="notifications-readall-btn" onClick={handleReadAll} style={{marginBottom:'16px'}}>Read All</button>
          {loading && <div className="loading-message">Loading...</div>}
          {error && <div className="notifications-error">{error}</div>}
          {!loading && !error && notifications.length === 0 && <div>No notifications found.</div>}
          {!loading && !error && notifications.length > 0 && (
            <ul className="notifications-list">
              {notifications.map(note => (
                <li key={note.notification_id} className="notification-item glass">
                  <div className="notification-message">{note.message}</div>
                  <div className="notification-date">{note.sent_date}</div>
                  {note.is_read === 0 && <span style={{color:'red',fontWeight:'bold',marginLeft:'8px'}}>Unread</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
