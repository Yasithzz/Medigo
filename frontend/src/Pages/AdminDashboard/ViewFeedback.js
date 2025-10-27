import React, { useState, useEffect } from 'react';
import './ViewFeedback.css';

export default function ViewFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  // Notification state
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  useEffect(() => {
    filterFeedbacks();
  }, [feedbacks, searchTerm, filterStatus, filterRating]);

  // Helper function to show notifications
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost/medigo/backend/api/getFeedback.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Fetched feedback data:', data);
      
      if (data.status === 'success') {
        setFeedbacks(data.feedbacks || []);
      } else {
        throw new Error(data.message || 'Failed to fetch feedbacks');
      }
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
      setError(err.message);
      // Set sample data for development
      setSampleFeedbacks();
    } finally {
      setLoading(false);
    }
  };

  // Sample data for development/testing
  const setSampleFeedbacks = () => {
    const sampleData = [
      {
        id: 1,
        customer_name: 'John Doe',
        email: 'john@example.com',
        rating: 5,
        subject: 'Excellent Service',
        message: 'Very satisfied with the quality of medicines and fast delivery. Highly recommended!',
        status: 'unread',
        created_at: '2025-01-15 10:30:00',
        order_id: 'ORD001'
      },
      {
        id: 2,
        customer_name: 'Jane Smith',
        email: 'jane@example.com',
        rating: 4,
        subject: 'Good Experience',
        message: 'Good service overall. Delivery was on time and products were well packaged.',
        status: 'read',
        created_at: '2025-01-14 15:45:00',
        order_id: 'ORD002'
      },
      {
        id: 3,
        customer_name: 'Mike Johnson',
        email: 'mike@example.com',
        rating: 3,
        subject: 'Average Service',
        message: 'Service was okay but could be improved. Delivery took longer than expected.',
        status: 'responded',
        created_at: '2025-01-13 09:20:00',
        order_id: 'ORD003'
      }
    ];
    setFeedbacks(sampleData);
  };

  const filterFeedbacks = () => {
    let filtered = feedbacks;

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(feedback =>
        feedback.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feedback.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(feedback => feedback.status === filterStatus);
    }

    // Filter by rating
    if (filterRating !== 'all') {
      filtered = filtered.filter(feedback => feedback.rating.toString() === filterRating);
    }

    // Sort by creation date (newest first)
    filtered = filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    setFilteredFeedbacks(filtered);
  };

  const handleViewFeedback = (feedback) => {
    setSelectedFeedback(feedback);
    setShowModal(true);
  };

  const handleMarkAsRead = async (feedbackId) => {
    try {
      // API call to mark as read
      const response = await fetch('http://localhost/medigo/backend/api/updateFeedbackStatus.php', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedback_id: feedbackId,
          status: 'read'
        }),
      });

      if (response.ok) {
        // Update local state
        setFeedbacks(prev => 
          prev.map(feedback => 
            feedback.id === feedbackId 
              ? { ...feedback, status: 'read' }
              : feedback
          )
        );
        showNotification('Feedback marked as read!', 'success');
      }
    } catch (err) {
      console.error('Error updating feedback status:', err);
      showNotification('Error updating status', 'error');
    }
  };

  const handleMarkAsResponded = async (feedbackId) => {
    try {
      // API call to mark as responded
      const response = await fetch('http://localhost/medigo/backend/api/updateFeedbackStatus.php', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          feedback_id: feedbackId,
          status: 'responded'
        }),
      });

      if (response.ok) {
        // Update local state
        setFeedbacks(prev => 
          prev.map(feedback => 
            feedback.id === feedbackId 
              ? { ...feedback, status: 'responded' }
              : feedback
          )
        );
        showNotification('Feedback marked as responded!', 'success');
      }
    } catch (err) {
      console.error('Error updating feedback status:', err);
      showNotification('Error updating status', 'error');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedFeedback(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'unread': return 'status-unread';
      case 'read': return 'status-read';
      case 'responded': return 'status-responded';
      default: return 'status-unread';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'unread': return 'Unread';
      case 'read': return 'Read';
      case 'responded': return 'Responded';
      default: return 'Unknown';
    }
  };

  return (
    <div className="view-feedback-container">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`notification-toast ${notification.type}`}>
          <div className="notification-content">
            <span className="notification-icon">
              {notification.type === 'success' ? '✓' : '⚠️'}
            </span>
            <span className="notification-message">{notification.message}</span>
            <button 
              className="notification-close"
              onClick={() => setNotification({ show: false, message: '', type: '' })}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="view-feedback-header">
        <h1>Customer Feedback</h1>
        <p>View and manage customer feedback and reviews</p>
      </div>

      {/* Controls Section */}
      <div className="controls-section">
        <div className="search-filter-container">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search by customer name, email, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="search-icon">🔍</div>
          </div>

          <div className="filter-container">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="status-filter"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="responded">Responded</option>
            </select>
          </div>

          <div className="filter-container">
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="rating-filter"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback Count */}
      <div className="feedback-count">
        <span>Showing {filteredFeedbacks.length} of {feedbacks.length} feedback entries</span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading feedback...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <p>Error: {error}</p>
          <button onClick={fetchFeedbacks} className="retry-btn">Retry</button>
        </div>
      )}

      {/* Feedback Cards */}
      {!loading && !error && (
        <div className="feedback-cards-container">
          {filteredFeedbacks.map((feedback) => (
            <div key={feedback.id} className="feedback-card">
              <div className="feedback-header">
                <div className="customer-info">
                  <h3>{feedback.customer_name}</h3>
                  <p>{feedback.email}</p>
                  {feedback.order_id && (
                    <span className="order-id">Order: {feedback.order_id}</span>
                  )}
                </div>
                <div className="feedback-meta">
                  <div className="rating">
                    <span className="stars">{renderStars(feedback.rating)}</span>
                    <span className="rating-text">{feedback.rating}/5</span>
                  </div>
                  <span className={`status-badge ${getStatusBadgeClass(feedback.status)}`}>
                    {getStatusText(feedback.status)}
                  </span>
                </div>
              </div>

              <div className="feedback-content">
                <h4>{feedback.subject}</h4>
                <p className="feedback-message">
                  {feedback.message.length > 150 
                    ? feedback.message.substring(0, 150) + '...' 
                    : feedback.message}
                </p>
              </div>

              <div className="feedback-footer">
                <span className="feedback-date">
                  {formatDate(feedback.created_at)}
                </span>
                <div className="feedback-actions">
                  <button
                    className="action-btn view-btn"
                    onClick={() => handleViewFeedback(feedback)}
                  >
                    👁️ View
                  </button>
                  {feedback.status === 'unread' && (
                    <button
                      className="action-btn read-btn"
                      onClick={() => handleMarkAsRead(feedback.id)}
                    >
                      ✓ Mark Read
                    </button>
                  )}
                  {feedback.status !== 'responded' && (
                    <button
                      className="action-btn respond-btn"
                      onClick={() => handleMarkAsResponded(feedback.id)}
                    >
                      💬 Mark Responded
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredFeedbacks.length === 0 && (
            <div className="no-feedback">
              <div className="no-feedback-icon">💬</div>
              <h3>No feedback found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      )}

      {/* Feedback Detail Modal */}
      {showModal && selectedFeedback && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>💬 Feedback Details</h3>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="modal-body">
              <div className="feedback-details">
                <div className="detail-section">
                  <h4>Customer Information</h4>
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{selectedFeedback.customer_name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{selectedFeedback.email}</span>
                  </div>
                  {selectedFeedback.order_id && (
                    <div className="detail-row">
                      <span className="detail-label">Order ID:</span>
                      <span className="detail-value">{selectedFeedback.order_id}</span>
                    </div>
                  )}
                  <div className="detail-row">
                    <span className="detail-label">Date:</span>
                    <span className="detail-value">{formatDate(selectedFeedback.created_at)}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Feedback</h4>
                  <div className="detail-row">
                    <span className="detail-label">Subject:</span>
                    <span className="detail-value">{selectedFeedback.subject}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Rating:</span>
                    <span className="detail-value rating-display">
                      <span className="stars">{renderStars(selectedFeedback.rating)}</span>
                      <span className="rating-text">({selectedFeedback.rating}/5)</span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className={`detail-value status-badge ${getStatusBadgeClass(selectedFeedback.status)}`}>
                      {getStatusText(selectedFeedback.status)}
                    </span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Message</h4>
                  <div className="feedback-message-full">
                    {selectedFeedback.message}
                  </div>
                </div>

                <div className="modal-actions">
                  {selectedFeedback.status === 'unread' && (
                    <button
                      className="action-btn read-btn"
                      onClick={() => {
                        handleMarkAsRead(selectedFeedback.id);
                        setSelectedFeedback({...selectedFeedback, status: 'read'});
                      }}
                    >
                      ✓ Mark as Read
                    </button>
                  )}
                  {selectedFeedback.status !== 'responded' && (
                    <button
                      className="action-btn respond-btn"
                      onClick={() => {
                        handleMarkAsResponded(selectedFeedback.id);
                        setSelectedFeedback({...selectedFeedback, status: 'responded'});
                      }}
                    >
                      💬 Mark as Responded
                    </button>
                  )}
                  <button className="action-btn close-btn-modal" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}