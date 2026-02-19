import React, { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { productService } from '../../services/productService';
import { toast } from 'react-toastify';
import { FaBox, FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import './ProductManagement.css';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    category: 'T-Shirts',
    price: '',
    stock: '',
    description: '',
    img: '',
    sub_category: '',
    size: '',
    color: '',
    gender: '',
  });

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        toast.success('Product updated successfully');
      } else {
        await productService.createProduct(formData);
        toast.success('Product created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Product operation error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Operation failed';
      toast.error(errorMsg);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(id);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'T-Shirts',
      price: '',
      stock: '',
      description: '',
      img: '',
      sub_category: '',
      size: '',
      color: '',
      gender: '',
    });
    setEditingProduct(null);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="product-management-container">
        <div className="product-header">
          <div className="header-content">
            <div className="header-icon">
              <FaBox />
            </div>
            <div>
              <h1>Product Management</h1>
              <p>Manage your product catalog</p>
            </div>
          </div>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary add-product-btn">
            <FaPlus /> Add New Product
          </button>
        </div>

        <div className="product-controls">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="product-stats">
            <span className="stat-badge">Total: {products.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <FaBox className="empty-icon" />
            <h3>No products found</h3>
            <p>Try adjusting your search or add a new product</p>
          </div>
        ) : (
          <div className="product-table-container">
            <table className="product-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="td-id">#{product.id}</td>
                    <td className="td-product">
                      <div className="product-cell">
                        <img src={product.img || '/images/placeholder.jpg'} alt={product.name} />
                        <span>{product.name}</span>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td className="td-price">₹{product.price}</td>
                    <td className="td-stock">{product.stock}</td>
                    <td>
                      <div className="action-buttons">
                        <button onClick={() => handleEdit(product)} className="btn-icon btn-edit" title="Edit">
                          <FaEdit />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="btn-icon btn-delete" title="Delete">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-modern" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Enter product name" />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleChange} required>
                      <option value="T-Shirts">T-Shirts</option>
                      <option value="Jackets">Jackets</option>
                      <option value="Hoodies">Hoodies</option>
                      <option value="Jeans">Jeans</option>
                      <option value="Shoes">Shoes</option>
                      <option value="Pants">Pants</option>
                      <option value="Shorts">Shorts</option>
                      <option value="Shirts">Shirts</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price (₹) *</label>
                    <input type="number" name="price" value={formData.price} onChange={handleChange} step="0.01" required placeholder="0.00" />
                  </div>
                  <div className="form-group">
                    <label>Stock *</label>
                    <input type="number" name="stock" value={formData.stock} onChange={handleChange} required placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Size</label>
                    <select name="size" value={formData.size} onChange={handleChange}>
                      <option value="">Select Size</option>
                      <option value="XS">XS (Extra Small)</option>
                      <option value="S">S (Small)</option>
                      <option value="M">M (Medium)</option>
                      <option value="L">L (Large)</option>
                      <option value="XL">XL (Extra Large)</option>
                      <option value="XXL">XXL (2X Large)</option>
                      <option value="One Size">One Size</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Color</label>
                    <input type="text" name="color" value={formData.color} onChange={handleChange} placeholder="e.g., Black, White, Red" />
                  </div>
                  <div className="form-group">
                    <label>Gender *</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} required>
                      <option value="">Select Gender</option>
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Kids">Kids</option>
                      <option value="Unisex">Unisex</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label>Image URL</label>
                    <input type="text" name="img" value={formData.img} onChange={handleChange} placeholder="https://example.com/image.jpg" />
                  </div>
                  <div className="form-group full-width">
                    <label>Description</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} rows="3" placeholder="Enter product description" />
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ProductManagement;
