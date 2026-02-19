import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { 
  FaBox, 
  FaShoppingCart, 
  FaRupeeSign, 
  FaUsers, 
  FaArrowUp,
  FaArrowDown,
  FaWarehouse,
  FaChartLine
} from 'react-icons/fa';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [orders, products] = await Promise.all([
        orderService.getAllOrders().catch(err => {
          console.error('Error fetching orders:', err);
          return [];
        }),
        productService.getAllProducts().catch(err => {
          console.error('Error fetching products:', err);
          return [];
        })
      ]);
      
      const totalRevenue = orders.length > 0 ? orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0) : 0;
      const pendingOrders = orders.length > 0 ? orders.filter(o => o.status === 'PLACED').length : 0;

      setStats({
        totalOrders: orders.length || 0,
        totalProducts: products.length || 0,
        totalRevenue: parseFloat(totalRevenue).toFixed(2),
        pendingOrders,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({
        totalOrders: 0,
        totalProducts: 0,
        totalRevenue: '0.00',
        pendingOrders: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here's what's happening with your store today.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner-large"></div>
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card revenue">
              <div className="stat-header">
                <div className="stat-icon-wrapper revenue-icon">
                  <FaRupeeSign />
                </div>
                <span className="stat-trend up">
                  <FaArrowUp /> 12%
                </span>
              </div>
              <div className="stat-content">
                <h3>₹{stats.totalRevenue}</h3>
                <p>Total Revenue</p>
              </div>
            </div>

            <div className="dashboard-stat-card orders">
              <div className="stat-header">
                <div className="stat-icon-wrapper orders-icon">
                  <FaShoppingCart />
                </div>
                <span className="stat-trend up">
                  <FaArrowUp /> 8%
                </span>
              </div>
              <div className="stat-content">
                <h3>{stats.totalOrders}</h3>
                <p>Total Orders</p>
              </div>
            </div>

            <div className="dashboard-stat-card products">
              <div className="stat-header">
                <div className="stat-icon-wrapper products-icon">
                  <FaBox />
                </div>
                <span className="stat-trend down">
                  <FaArrowDown /> 3%
                </span>
              </div>
              <div className="stat-content">
                <h3>{stats.totalProducts}</h3>
                <p>Total Products</p>
              </div>
            </div>

            <div className="dashboard-stat-card pending">
              <div className="stat-header">
                <div className="stat-icon-wrapper pending-icon">
                  <FaUsers />
                </div>
                <span className="stat-badge">{stats.pendingOrders} New</span>
              </div>
              <div className="stat-content">
                <h3>{stats.pendingOrders}</h3>
                <p>Pending Orders</p>
              </div>
            </div>
          </div>

          <div className="dashboard-actions-grid">
            <Link to="/admin/products" className="dashboard-action-card">
              <div className="action-icon products-bg">
                <FaBox />
              </div>
              <div className="action-content">
                <h3>Manage Products</h3>
                <p>Add, edit, or delete products from your catalog</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>

            <Link to="/admin/orders" className="dashboard-action-card">
              <div className="action-icon orders-bg">
                <FaShoppingCart />
              </div>
              <div className="action-content">
                <h3>Manage Orders</h3>
                <p>View and update order status and details</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>

            <Link to="/admin/inventory" className="dashboard-action-card">
              <div className="action-icon inventory-bg">
                <FaWarehouse />
              </div>
              <div className="action-content">
                <h3>Manage Inventory</h3>
                <p>Track and update stock levels for all products</p>
              </div>
              <div className="action-arrow">→</div>
            </Link>

            <div className="dashboard-action-card disabled">
              <div className="action-icon analytics-bg">
                <FaChartLine />
              </div>
              <div className="action-content">
                <h3>Analytics</h3>
                <p>View detailed reports and insights (Coming Soon)</p>
              </div>
              <div className="action-arrow">→</div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
