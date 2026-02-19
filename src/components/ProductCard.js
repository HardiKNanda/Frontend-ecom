import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaStar, FaShoppingCart } from 'react-icons/fa';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isAdding) return;
    
    setIsAdding(true);
    try {
      if (onAddToCart) {
        await onAddToCart(product);
      }
    } finally {
      setTimeout(() => setIsAdding(false), 1000);
    }
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const rating = product.rating || 4.5;
  const reviews = product.reviews || 0;

  return (
    <Link to={`/products/${product.id}`} className="product-card-modern">
      <div className="product-card-image-wrapper">
        <img 
          src={product.img || '/images/placeholder.jpg'} 
          alt={product.name}
          className="product-card-image"
          loading="lazy"
        />
        <button 
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={toggleWishlist}
          aria-label="Add to wishlist"
        >
          {isWishlisted ? <FaHeart /> : <FaRegHeart />}
        </button>
        {product.stock < 10 && product.stock > 0 && (
          <span className="stock-badge low-stock">Only {product.stock} left</span>
        )}
        {product.stock === 0 && (
          <span className="stock-badge out-of-stock">Out of Stock</span>
        )}
      </div>
      
      <div className="product-card-content">
        <p className="product-brand">{product.brand}</p>
        <h3 className="product-name">{product.name}</h3>
        
        <div className="product-rating">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <FaStar 
                key={i} 
                className={i < Math.floor(rating) ? 'star-filled' : 'star-empty'}
              />
            ))}
          </div>
          <span className="rating-text">({reviews})</span>
        </div>
        
        <div className="product-footer">
          <div className="product-price-section">
            <span className="product-price">₹{product.price}</span>
            {product.originalPrice && (
              <span className="product-original-price">₹{product.originalPrice}</span>
            )}
          </div>
          
          <button 
            className={`add-to-cart-btn ${isAdding ? 'adding' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isAdding}
          >
            {isAdding ? (
              <span className="spinner"></span>
            ) : (
              <FaShoppingCart />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
