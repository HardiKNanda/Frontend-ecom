import React, { useEffect, useState } from 'react';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import EmptyState from '../../components/EmptyState';
import { notificationService } from '../../services/notificationService';
import { FaCheckCircle, FaBox, FaCreditCard, FaTruck } from 'react-icons/fa';
import './Notifications.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = filter === 'unread' 
        ? await notificationService.getUnreadNotifications()
        : await notificationService.getAllNotifications();
      
      // Handle empty or invalid response
      if (!data) {
        console.warn('No data received from notification service');
        setNotifications([]);
        return;
      }
      
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      
      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 400) {
        console.error('Authentication error - userId may be missing or invalid');
      }
      
      // Set empty array on error to prevent UI issues
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      fetchNotifications();
    } catch (error) {
      console.error('Error marking as read:', error);
      // Show user-friendly error message
      alert('Failed to mark notification as read. Please try again.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
      // Show user-friendly error message
      alert('Failed to mark all notifications as read. Please try again.');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'ORDER':
        return <FaBox className="notif-icon order" />;
      case 'PAYMENT':
        return <FaCreditCard className="notif-icon payment" />;
      case 'SHIPPING':
        return <FaTruck className="notif-icon shipping" />;
      default:
        return <FaCheckCircle className="notif-icon default" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div>
        <NavbarModern />
        <div className="notifications-container">
          <p className="loading-text">Loading notifications...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <NavbarModern />
      
      <div className="notifications-container">
        <div className="notifications-header">
          <h2>Notifications</h2>
          <div className="notifications-actions">
            <div className="filter-tabs">
              <button 
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-tab ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Unread
              </button>
            </div>
            {notifications.some(n => !n.read) && (
              <button 
                className="btn btn-outline mark-all-btn"
                onClick={handleMarkAllAsRead}
              >
                Mark All as Read
              </button>
            )}
          </div>
        </div>

        {notifications.length === 0 ? (
          <EmptyState 
            type="notifications"
            title="No notifications"
            message={filter === 'unread' ? "You're all caught up!" : "You don't have any notifications yet."}
            actionText="Browse Products"
            actionLink="/products"
          />
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <div 
                key={notification.id} 
                className={`notification-card ${!notification.read ? 'unread' : ''}`}
              >
                <div className="notification-icon-wrapper">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-details">
                  <div className="notification-type-badge">
                    {notification.type}
                  </div>
                  <p className="notification-text">{notification.message}</p>
                  <span className="notification-timestamp">
                    {formatDate(notification.createdAt)}
                  </span>
                </div>
                {!notification.read && (
                  <button 
                    className="mark-read-btn"
                    onClick={() => handleMarkAsRead(notification.id)}
                    title="Mark as read"
                  >
                    <FaCheckCircle />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Notifications;
