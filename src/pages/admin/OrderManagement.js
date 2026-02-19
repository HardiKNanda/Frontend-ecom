import React, { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { orderService } from '../../services/orderService';
import { toast } from 'react-toastify';
import { FaShoppingBag, FaSearch, FaFilter } from 'react-icons/fa';
import './OrderManagement.css';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await orderService.getAllOrders();
      console.log('Fetched orders:', data);
      console.log('First order structure:', data[0]);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      console.log('Order ID:', orderId, 'New Status:', newStatus);
      if (!orderId) {
        toast.error('Invalid order ID');
        return;
      }
      const result = await orderService.updateOrderStatus(orderId, newStatus);
      console.log('Update result:', result);
      toast.success(`Order #${orderId} status updated to ${newStatus}`);
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      console.error('Error details:', error.response?.data);
      toast.error(`Failed to update status: ${error.response?.data?.message || error.message}`);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'status-pending',
      PLACED: 'status-placed',
      PAID: 'status-paid',
      SHIPPED: 'status-shipped',
      DELIVERED: 'status-delivered',
      CANCELLED: 'status-cancelled',
    };
    return colors[status] || 'status-default';
  };

  const filteredOrders = orders.filter(order => {
    // If no search term, just filter by status
    if (!searchTerm || searchTerm.trim() === '') {
      if (filterStatus === 'all') return true;
      return order.status === filterStatus;
    }
    
    // If there's a search term, check both ID and name
    const matchesSearch = 
      (order.id && order.id.toString().includes(searchTerm)) ||
      (order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && order.status === filterStatus;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'PENDING').length,
    placed: orders.filter(o => o.status === 'PLACED').length,
    shipped: orders.filter(o => o.status === 'SHIPPED').length,
    delivered: orders.filter(o => o.status === 'DELIVERED').length,
  };

  return (
    <AdminLayout>
      <div className="order-management-container">
        <div className="order-header">
          <div className="header-content">
            <div className="header-icon">
              <FaShoppingBag />
            </div>
            <div>
              <h1>Order Management</h1>
              <p>View and manage all customer orders</p>
            </div>
          </div>
        </div>

        <div className="order-stats">
          <div className="stat-card">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{stats.placed}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Shipped</div>
            <div className="stat-value">{stats.shipped}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Delivered</div>
            <div className="stat-value">{stats.delivered}</div>
          </div>
        </div>

        <div className="order-controls">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by order ID or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Orders</option>
              <option value="PENDING">Pending</option>
              <option value="PLACED">Placed</option>
              <option value="PAID">Paid</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <FaShoppingBag className="empty-icon" />
            <h3>No orders found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="order-table-container">
            <table className="order-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.orderId || order.id}>
                    <td className="td-id">#{order.orderId || order.id}</td>
                    <td className="td-customer">{order.user?.name || 'N/A'}</td>
                    <td className="td-amount">₹{order.totalAmount}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="td-date">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.orderId || order.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PLACED">Placed</option>
                        <option value="PAID">Paid</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default OrderManagement;
