import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import { FaCheckCircle, FaBox, FaMapMarkerAlt, FaRupeeSign } from 'react-icons/fa';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    console.log('OrderSuccess - location.state:', location.state);
    console.log('OrderSuccess - order:', location.state?.order);
    
    // Get order details from navigation state or localStorage
    if (location.state?.order) {
      setOrderDetails(location.state.order);
      // Clear the stored order since we got it from state
      localStorage.removeItem('lastOrder');
    } else {
      // Try to get from localStorage as fallback
      const storedOrder = localStorage.getItem('lastOrder');
      if (storedOrder) {
        console.log('Loading order from localStorage');
        setOrderDetails(JSON.parse(storedOrder));
        localStorage.removeItem('lastOrder');
      } else {
        console.log('No order details found, will redirect to orders page');
        // If no order details, redirect to orders page after a short delay
        const timer = setTimeout(() => {
          navigate('/orders');
        }, 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [location, navigate]);

  if (!orderDetails) {
    return (
      <div>
        <NavbarModern />
        <div className="order-success-container">
          <div className="success-card">
            <FaCheckCircle className="success-icon" />
            <h1>Order Placed Successfully!</h1>
            <p>Redirecting to your orders...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <NavbarModern />
      
      <div className="order-success-container">
        {/* Success Header */}
        <div className="success-header">
          <div className="success-icon-wrapper">
            <FaCheckCircle className="success-icon-large" />
          </div>
          <h1 className="success-title">Order Placed Successfully!</h1>
          <p className="success-subtitle">
            Thank you for your purchase. Your order has been confirmed.
          </p>
        </div>

        {/* Checkout Steps - All Complete */}
        <div className="checkout-steps-success">
          <div className="step completed">
            <span className="step-number">✓</span>
            <span className="step-label">Shipping</span>
          </div>
          <div className="step-line completed"></div>
          <div className="step completed">
            <span className="step-number">✓</span>
            <span className="step-label">Payment</span>
          </div>
          <div className="step-line completed"></div>
          <div className="step completed">
            <span className="step-number">✓</span>
            <span className="step-label">Confirmation</span>
          </div>
        </div>

        {/* Order Details Card */}
        <div className="order-details-card">
          <div className="order-header-section">
            <FaBox className="order-icon" />
            <div>
              <h2>Order #{orderDetails.orderId}</h2>
              <p className="order-date">
                Placed on {new Date(orderDetails.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>

          <div className="order-info-grid">
            {/* Shipping Address */}
            <div className="info-section">
              <div className="info-header">
                <FaMapMarkerAlt />
                <h3>Shipping Address</h3>
              </div>
              <p className="info-text">{orderDetails.address}</p>
              <p className="info-text">Phone: {orderDetails.phoneNumber}</p>
            </div>

            {/* Order Summary */}
            <div className="info-section">
              <div className="info-header">
                <FaRupeeSign />
                <h3>Order Summary</h3>
              </div>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{orderDetails.totalAmount}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="free-text">FREE</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{orderDetails.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          {orderDetails.items && orderDetails.items.length > 0 && (
            <div className="order-items-section">
              <h3>Order Items ({orderDetails.items.length})</h3>
              <div className="items-list">
                {orderDetails.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <div className="item-info">
                      <span className="item-name">Product #{item.productId}</span>
                      <span className="item-quantity">Qty: {item.quantity}</span>
                    </div>
                    <span className="item-price">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Badge */}
          <div className="status-badge-section">
            <span className="status-badge success">
              {orderDetails.status || 'PLACED'}
            </span>
            <span className="payment-status">
              Payment: {orderDetails.paymentStatus || 'PENDING'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/orders')}
          >
            View All Orders
          </button>
          <button 
            className="btn btn-outline"
            onClick={() => navigate('/products')}
          >
            Continue Shopping
          </button>
        </div>

        {/* Info Message */}
        <div className="info-message">
          <p>
            📧 A confirmation email has been sent to your registered email address.
          </p>
          <p>
            📦 You can track your order status from the "My Orders" page.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default OrderSuccess;
