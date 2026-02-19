import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import { productService } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaShoppingCart, FaHeart } from 'react-icons/fa';
import './ProductDetailsModern.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const data = await productService.getProductById(id);
      setProduct(data);
      // Set default size if available
      if (data.size) {
        setSelectedSize(data.size);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Product not found');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }

    // Frontend stock check
    if (product.stock === 0 || product.stock < quantity) {
      toast.error(`Product is out of stock. Available: ${product.stock || 0}`);
      return;
    }

    try {
      await addToCart(product.id, quantity, selectedSize);
      toast.success('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      // Extract error message from response
      const errorMessage = error.response?.data || 
                          error.response?.data?.message || 
                          error.message || 
                          'Failed to add to cart';
      toast.error(typeof errorMessage === 'string' ? errorMessage : 'Failed to add to cart');
    }
  };

  if (loading) return <div><NavbarModern /><div className="loading-container"><p>Loading...</p></div><Footer /></div>;
  if (!product) return <div><NavbarModern /><div className="loading-container"><p>Product not found</p></div><Footer /></div>;

  return (
    <div>
      <NavbarModern />
      <div className="product-details-container">
        <div className="product-image-section">
          <img src={product.img || '/images/placeholder.jpg'} alt={product.name} className="product-image-main" />
        </div>
        <div className="product-info-section">
          <p className="product-brand-detail">{product.brand}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-price-detail">₹{product.price}</p>
          
          {product.description && (
            <p className="product-description">{product.description}</p>
          )}
          
          <div className="product-meta-grid">
            <div className="meta-item">
              <span className="meta-label">Category:</span>
              <span className="meta-value">{product.category}</span>
            </div>
            {product.color && (
              <div className="meta-item">
                <span className="meta-label">Color:</span>
                <span className="meta-value">{product.color}</span>
              </div>
            )}
            <div className="meta-item">
              <span className="meta-label">Stock:</span>
              <span className={`meta-value ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>
          </div>

          <div className="size-selector-modern">
            <label className="selector-label">Select Size:</label>
            <div className="size-options">
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                <button
                  key={size}
                  className={`size-option ${selectedSize === size ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="quantity-selector-modern">
            <label className="selector-label">Quantity:</label>
            <div className="quantity-controls-detail">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                <FaMinus />
              </button>
              <span className="quantity-display">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}>
                <FaPlus />
              </button>
            </div>
          </div>

          <div className="action-buttons">
            <button
              className="btn btn-primary btn-lg add-to-cart-detail"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <FaShoppingCart />
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button className="btn btn-outline btn-lg wishlist-btn-detail">
              <FaHeart /> Wishlist
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetails;
