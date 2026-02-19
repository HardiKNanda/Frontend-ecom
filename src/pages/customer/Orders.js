import React, { useEffect, useState } from 'react';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import EmptyState from '../../components/EmptyState';
import { orderService } from '../../services/orderService';
import { FaBox, FaCheckCircle, FaTruck, FaTimesCircle } from 'react-icons/fa';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      console.log('Orders fetched:', data);
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      console.error('Error response:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <NavbarModern />
        <div className="orders-container">
          <p>Loading orders...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <NavbarModern />
      <div className="orders-container">
        <h2>My Orders</h2>
        {orders.length === 0 ? (
          <EmptyState 
            type="orders"
            title="No orders yet"
            message="You haven't placed any orders. Start shopping to see your orders here."
            actionText="Browse Products"
            actionLink="/products"
          />
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.orderId} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>Order #{order.orderId}</h3>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`order-status status-${order.status.toLowerCase()}`}
                  >
                    {order.status === 'PLACED' && <FaBox />}
                    {order.status === 'PAID' && <FaCheckCircle />}
                    {order.status === 'SHIPPED' && <FaTruck />}
                    {order.status === 'DELIVERED' && <FaCheckCircle />}
                    {order.status === 'CANCELLED' && <FaTimesCircle />}
                    {order.status}
                  </span>
                </div>
                <div className="order-details">
                  <p><strong>Total Amount:</strong> ₹{order.totalAmount}</p>
                  <p><strong>Shipping Address:</strong> {order.address}</p>
                </div>
                {order.items && (
                  <div className="order-items">
                    <h4>Items:</h4>
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <span>{item.product?.name} x {item.quantity}</span>
                        <span>₹{item.price}</span>
                      </div>
                    ))}
                  </div>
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

export default Orders;
