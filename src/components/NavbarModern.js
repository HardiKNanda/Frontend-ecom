import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaSearch, FaShoppingCart, FaUser, FaBars, FaTimes, FaBell } from 'react-icons/fa';
import { notificationService } from '../services/notificationService';
import './NavbarModern.css';

const NavbarModern = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  const isLoggedIn = !!localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  const userName = localStorage.getItem('userName');
  
  // Get cart count from localStorage or context
  const getCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '{"items":[]}');
      return cart.items?.length || 0;
    } catch {
      return 0;
    }
  };
  
  const [cartCount, setCartCount] = useState(getCartCount());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    
    const handleStorageChange = () => {
      setCartCount(getCartCount());
    };
    
    // Fetch notifications if logged in
    const fetchNotifications = async () => {
      if (isLoggedIn && userRole !== 'ADMIN') {
        try {
          // Check if token exists before making request
          const token = localStorage.getItem('token');
          if (!token) {
            console.log('No token available, skipping notification fetch');
            return;
          }
          
          // Use unread-count endpoint for badge (more efficient)
          try {
            const unreadCountResponse = await notificationService.getUnreadCount();
            setUnreadCount(typeof unreadCountResponse === 'number' ? unreadCountResponse : 0);
          } catch (countError) {
            // Fallback to fetching unread list if count endpoint fails
            if (countError.response?.status !== 401) {
              const unread = await notificationService.getUnreadNotifications();
              setUnreadCount(unread?.length || 0);
            }
          }
          
          // Fetch latest notifications for dropdown
          const all = await notificationService.getAllNotifications();
          setNotifications(all?.slice(0, 5) || []); // Show latest 5
        } catch (error) {
          // Only log if it's not a 401 error (which is expected when not logged in)
          if (error.response?.status === 401) {
            // Token expired or invalid - silently fail
            console.log('Notification fetch failed: Unauthorized (token may be expired)');
          } else if (error.response?.status === 400) {
            // Bad request - missing userId header
            console.warn('Notification fetch failed: Missing userId in token');
          } else {
            console.error('Error fetching notifications:', error);
          }
          // Reset to empty state on error
          setUnreadCount(0);
          setNotifications([]);
        }
      }
    };
    
    fetchNotifications();
    
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('storage', handleStorageChange);
    
    // Update cart count and notifications periodically
    const interval = setInterval(() => {
      handleStorageChange();
      fetchNotifications();
    }, 30000); // Every 30 seconds
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [isLoggedIn, userRole]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    setIsMobileMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setIsMobileMenuOpen(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.read) {
        await notificationService.markAsRead(notification.id);
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      setShowNotifications(false);
      navigate('/notifications');
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar-modern ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">U</span>
          <span className="logo-text">UrbanWear</span>
        </Link>

        <form className="navbar-search-modern" onSubmit={handleSearch}>
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className={`navbar-links-modern ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          {isLoggedIn ? (
            <>
              {userRole === 'ADMIN' ? (
                <>
                  <Link 
                    to="/" 
                    className={`nav-link ${isActive('/') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <Link 
                    to="/admin/dashboard" 
                    className={`nav-link ${isActive('/admin/dashboard') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/admin/products" 
                    className={`nav-link ${isActive('/admin/products') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Products
                  </Link>
                  <Link 
                    to="/admin/orders" 
                    className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Orders
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    to="/" 
                    className={`nav-link ${isActive('/') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <Link 
                    to="/products" 
                    className={`nav-link ${isActive('/products') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Shop
                  </Link>
                  <Link 
                    to="/orders" 
                    className={`nav-link ${isActive('/orders') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    My Orders
                  </Link>
                </>
              )}
              
              <div className="navbar-actions">
                {userRole !== 'ADMIN' && (
                  <>
                    <div className="notification-menu">
                      <button 
                        className="icon-btn notification-btn"
                        onClick={() => setShowNotifications(!showNotifications)}
                      >
                        <FaBell />
                        {unreadCount > 0 && (
                          <span className="notification-badge">{unreadCount}</span>
                        )}
                      </button>
                      {showNotifications && (
                        <div className="notification-dropdown">
                          <div className="notification-header">
                            <h4>Notifications</h4>
                            <Link 
                              to="/notifications" 
                              onClick={() => setShowNotifications(false)}
                              className="view-all-link"
                            >
                              View All
                            </Link>
                          </div>
                          <div className="notification-list">
                            {notifications.length === 0 ? (
                              <div className="no-notifications">
                                <p>No notifications yet</p>
                              </div>
                            ) : (
                              notifications.map((notif) => (
                                <div 
                                  key={notif.id} 
                                  className={`notification-item ${!notif.read ? 'unread' : ''}`}
                                  onClick={() => handleNotificationClick(notif)}
                                >
                                  <div className="notification-icon">
                                    {notif.type === 'ORDER' && '📦'}
                                    {notif.type === 'PAYMENT' && '💳'}
                                    {notif.type === 'SHIPPING' && '🚚'}
                                  </div>
                                  <div className="notification-content">
                                    <p className="notification-message">{notif.message}</p>
                                    <span className="notification-time">
                                      {new Date(notif.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <Link 
                      to="/cart" 
                      className="icon-btn cart-btn"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <FaShoppingCart />
                      {cartCount > 0 && (
                        <span className="cart-badge-modern">{cartCount}</span>
                      )}
                    </Link>
                  </>
                )}
                
                <div className="user-menu">
                  <button className="icon-btn user-btn">
                    <FaUser />
                  </button>
                  <div className="user-dropdown">
                    <div className="user-info">
                      <p className="user-name">{userName || 'User'}</p>
                      <p className="user-role">{userRole}</p>
                    </div>
                    <button onClick={handleLogout} className="dropdown-logout-btn">
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link 
                to="/" 
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/products" 
                className={`nav-link ${isActive('/products') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Shop
              </Link>
              <Link 
                to="/login" 
                className="btn-login"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="btn-register"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button 
          className="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default NavbarModern;
