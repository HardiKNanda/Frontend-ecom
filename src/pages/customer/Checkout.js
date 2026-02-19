import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { toast } from 'react-toastify';
import { FaMapMarkerAlt, FaPhone, FaLock } from 'react-icons/fa';
import './CheckoutModern.css';

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phoneNumber: '',
  });

  useEffect(() => {
    if (!cart || !cart.items || cart.items.length === 0) {
      navigate('/cart');
    }
    
    // Check if Razorpay script is loaded
    const checkRazorpay = () => {
      if (window.Razorpay) {
        setRazorpayLoaded(true);
      } else {
        // Retry after a short delay
        setTimeout(checkRazorpay, 100);
      }
    };
    checkRazorpay();
  }, [cart, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate cart has items
      if (!cart || !cart.items || cart.items.length === 0) {
        toast.error('Your cart is empty');
        setLoading(false);
        return;
      }

      // Validate userId
      const userId = localStorage.getItem('userId');
      if (!userId) {
        toast.error('Please login to place an order');
        navigate('/login');
        return;
      }

      console.log('Placing order with cart:', cart);
      console.log('User ID:', userId);

      // Step 1: Create order
      const orderData = {
        address: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`,
        phoneNumber: formData.phoneNumber,
        totalAmount: parseFloat(calculateTotal()),
      };

      console.log('Order data:', orderData);

      const order = await orderService.checkout(orderData);
      console.log('Order created:', order);
      
      // Step 2: Create Razorpay payment
      const paymentResponse = await paymentService.createPayment(
        order.orderId,
        parseInt(userId),
        parseFloat(calculateTotal())
      );

      // Step 3: Open Razorpay checkout
      const options = {
        key: 'rzp_test_SEQHT7tqw33nRK', // Replace with your Razorpay key
        amount: paymentResponse.amount * 100, // Amount in paise
        currency: paymentResponse.currency,
        name: 'UrbanWear Co.',
        description: 'Order Payment',
        order_id: paymentResponse.razorpayOrderId,
        handler: async function (response) {
          try {
            console.log('Payment response from Razorpay:', response);
            
            // Step 4: Verify payment - wait for completion
            const verifyResult = await paymentService.verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            );
            
            console.log('Verification result:', verifyResult);
            
            // Ensure verification completed successfully before proceeding
            if (verifyResult && (verifyResult === 'Payment verified successfully' || verifyResult.includes('success'))) {
              console.log('Payment verified successfully, proceeding with order completion');
              console.log('Order object to pass:', order);
              console.log('Order ID:', order?.orderId);
              
              // Store order in localStorage as backup
              localStorage.setItem('lastOrder', JSON.stringify(order));
              
              // Clear cart first
              await clearCart();
              
              // Small delay to ensure backend updates are complete
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Navigate to success page with order details ONLY after verification
              console.log('Navigating to order-success with order:', order);
              navigate('/order-success', { 
                state: { order },
                replace: true 
              });
              
              toast.success('Order placed successfully!');
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            console.error('Error response:', error.response?.data);
            toast.error(error.response?.data?.message || 'Payment verification failed. Please contact support.');
            setLoading(false);
            // Don't navigate on error - stay on checkout page so user can retry
          }
        },
        prefill: {
          name: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).name : '',
          email: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : '',
          contact: formData.phoneNumber
        },
        theme: {
          color: '#3399cc'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            toast.info('Payment cancelled');
          }
        }
      };

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        toast.error('Payment gateway not loaded. Please refresh the page and try again.');
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
      setLoading(false);
      
    } catch (error) {
      console.error('Checkout error:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || error.message 
        || 'Checkout failed';
      
      toast.error(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div>
      <NavbarModern />
      <div className="checkout-container-modern">
        <div className="checkout-header">
          <h2>Checkout</h2>
          <div className="checkout-steps">
            <div className="step active">
              <span className="step-number">1</span>
              <span className="step-label">Shipping</span>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <span className="step-number">2</span>
              <span className="step-label">Payment</span>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <span className="step-number">3</span>
              <span className="step-label">Confirmation</span>
            </div>
          </div>
        </div>

        <div className="checkout-content-modern">
          <form onSubmit={handleSubmit} className="checkout-form-modern">
            <div className="form-section">
              <h3><FaMapMarkerAlt /> Shipping Address</h3>
              
              <div className="input-group">
                <label className="input-label">Street Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your street address"
                  required
                  className="input-field"
                />
              </div>

              <div className="form-row-modern">
                <div className="input-group">
                  <label className="input-label">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                    required
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Zip Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    placeholder="Zip"
                    required
                    className="input-field"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label"><FaPhone /> Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  required
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg place-order-btn-modern" disabled={loading}>
              <FaLock />
              {loading ? 'Processing...' : 'Proceed to Payment'}
            </button>
          </form>

          <div className="order-summary-modern">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {cart?.items?.map((item) => (
                <div key={item.id} className="summary-item-modern">
                  <div className="item-details">
                    <img src={item.img || item.product?.img || '/images/placeholder.jpg'} alt={item.product?.name} />
                    <div>
                      <p className="item-name">{item.product?.name}</p>
                      <p className="item-quantity">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="summary-breakdown">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>₹{calculateTotal()}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span className="free-shipping">Free</span>
              </div>
              <div className="summary-row total-row">
                <span>Total:</span>
                <span>₹{calculateTotal()}</span>
              </div>
            </div>

            <div className="secure-checkout-badge">
              <FaLock /> Secure Checkout
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Checkout;
