import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import EmptyState from '../../components/EmptyState';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';
import './CartModern.css';

const Cart = () => {
  const { cart, updateCart, removeFromCart, refreshCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    refreshCart();
  }, []);

  const handleQuantityChange = async (itemId, newQuantity, productId) => {
    if (newQuantity < 1) return;
    try {
      await updateCart(productId, newQuantity);
      toast.success('Cart updated');
    } catch (error) {
      toast.error('Failed to update cart');
    }
  };

  const handleRemove = async (itemId, productId) => {
    try {
      await removeFromCart(productId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div>
        <NavbarModern />
        <EmptyState 
          type="cart"
          title="Your cart is empty"
          message="Looks like you haven't added anything to your cart yet."
          actionText="Start Shopping"
          actionLink="/products"
        />
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <NavbarModern />
      <div className="cart-container">
        <h2>Shopping Cart</h2>
        <div className="cart-content">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.img || item.product?.img || '/images/placeholder.jpg'} alt={item.name || item.product?.name} />
                <div className="cart-item-details">
                  <h3>{item.name || item.product?.name || 'Product'}</h3>
                  <p className="brand">{item.product?.brand || ''}</p>
                  <p className="price">₹{item.price || 0}</p>
                  {item.size && <p className="size">Size: {item.size}</p>}
                </div>
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button 
                      onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.productId)}
                      disabled={item.quantity <= 1}
                    >
                      <FaMinus />
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.productId)}>
                      <FaPlus />
                    </button>
                  </div>
                  <button onClick={() => handleRemove(item.id, item.productId)} className="remove-btn">
                    <FaTrash /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{calculateTotal()}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span className="free">Free</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>₹{calculateTotal()}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn btn-primary checkout-btn">
              Proceed to Checkout
            </button>
            <button onClick={() => navigate('/products')} className="btn btn-outline continue-shopping-btn">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
