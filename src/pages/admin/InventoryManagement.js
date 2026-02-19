import React, { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { productService } from '../../services/productService';
import { toast } from 'react-toastify';
import { FaBox, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaSearch, FaFilter } from 'react-icons/fa';
import './InventoryManagement.css';

const InventoryManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await productService.getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async (productId, newStock) => {
    try {
      const product = products.find(p => p.id === productId);
      await productService.updateProduct(productId, { ...product, stock: newStock });
      toast.success('Stock updated successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to update stock');
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Out of Stock', className: 'status-out', icon: <FaTimesCircle /> };
    if (stock < 10) return { text: 'Low Stock', className: 'status-low', icon: <FaExclamationTriangle /> };
    return { text: 'In Stock', className: 'status-in', icon: <FaCheckCircle /> };
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'out') return matchesSearch && product.stock === 0;
    if (filterStatus === 'low') return matchesSearch && product.stock > 0 && product.stock < 10;
    if (filterStatus === 'in') return matchesSearch && product.stock >= 10;
    return matchesSearch;
  });

  const stats = {
    total: products.length,
    inStock: products.filter(p => p.stock >= 10).length,
    lowStock: products.filter(p => p.stock > 0 && p.stock < 10).length,
    outOfStock: products.filter(p => p.stock === 0).length,
  };

  return (
    <AdminLayout>
      <div className="inventory-container">
        <div className="inventory-header">
          <div className="header-content">
            <div className="header-icon">
              <FaBox />
            </div>
            <div>
              <h1>Inventory Management</h1>
              <p>Monitor and manage product stock levels</p>
            </div>
          </div>
        </div>

        <div className="inventory-stats">
          <div className="stat-card">
            <div className="stat-icon total">
              <FaBox />
            </div>
            <div className="stat-info">
              <span className="stat-label">Total Products</span>
              <span className="stat-value">{stats.total}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon in-stock">
              <FaCheckCircle />
            </div>
            <div className="stat-info">
              <span className="stat-label">In Stock</span>
              <span className="stat-value">{stats.inStock}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon low-stock">
              <FaExclamationTriangle />
            </div>
            <div className="stat-info">
              <span className="stat-label">Low Stock</span>
              <span className="stat-value">{stats.lowStock}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon out-stock">
              <FaTimesCircle />
            </div>
            <div className="stat-info">
              <span className="stat-label">Out of Stock</span>
              <span className="stat-value">{stats.outOfStock}</span>
            </div>
          </div>
        </div>

        <div className="inventory-controls">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <FaFilter className="filter-icon" />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Products</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Loading inventory...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <FaBox className="empty-icon" />
            <h3>No products found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="inventory-table-container">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Size</th>
                  <th>Price</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                  <th>Update Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product.stock);
                  return (
                    <tr key={product.id}>
                      <td className="td-id">#{product.id}</td>
                      <td className="td-product">
                        <div className="product-cell">
                          <img src={product.img || '/images/placeholder.jpg'} alt={product.name} />
                          <span>{product.name}</span>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td><span className="size-badge">{product.size}</span></td>
                      <td className="td-price">₹{product.price}</td>
                      <td className="td-stock">{product.stock}</td>
                      <td>
                        <span className={`status-badge ${status.className}`}>
                          {status.icon}
                          {status.text}
                        </span>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          defaultValue={product.stock}
                          className="stock-input"
                          onBlur={(e) => {
                            const newStock = parseInt(e.target.value);
                            if (!isNaN(newStock) && newStock !== product.stock) {
                              handleStockUpdate(product.id, newStock);
                            }
                          }}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.target.blur();
                            }
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default InventoryManagement;
