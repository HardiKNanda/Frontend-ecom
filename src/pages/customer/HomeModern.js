import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import ProductCard from '../../components/ProductCard';
import { ProductGridSkeleton } from '../../components/LoadingSkeleton';
import { productService } from '../../services/productService';
import { cartService } from '../../services/cartService';
import { toast } from 'react-toastify';
import { FaArrowRight, FaTruck, FaShieldAlt, FaUndo, FaHeadset } from 'react-icons/fa';
import './HomeModern.css';

const HomeModern = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const data = await productService.getAllProducts();
      setFeaturedProducts(data.slice(0, 8));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    // Frontend stock check
    if (product.stock === 0 || product.stock < 1) {
      toast.error('Product is out of stock');
      return;
    }

    try {
      await cartService.addToCart(product.id, 1, null);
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

  const categories = [
    { 
      name: 'Men\'s Fashion', 
      description: 'Trendy styles for men',
      link: '/products?gender=Men',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    { 
      name: 'Women\'s Fashion', 
      description: 'Elegant collections',
      link: '/products?gender=Women',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    { 
      name: 'Kids\' Fashion', 
      description: 'Fun styles for kids',
      link: '/products?gender=Kids',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    { 
      name: 'New Arrivals', 
      description: 'Latest trends',
      link: '/products?sort=newest',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    }
  ];

  const features = [
    {
      icon: <FaTruck />,
      title: 'Free Shipping',
      description: 'On orders above ₹999'
    },
    {
      icon: <FaShieldAlt />,
      title: 'Secure Payment',
      description: '100% secure transactions'
    },
    {
      icon: <FaUndo />,
      title: 'Easy Returns',
      description: '30-day return policy'
    },
    {
      icon: <FaHeadset />,
      title: '24/7 Support',
      description: 'Dedicated customer service'
    }
  ];

  return (
    <div className="home-modern">
      <NavbarModern />
      
      {/* Hero Section */}
      <section className="hero-modern">
        <div className="hero-container">
          <div className="hero-content">
            <span className="hero-badge">New Collection 2026</span>
            <h1 className="hero-title">
              Elevate Your Style
              <span className="hero-highlight"> with UrbanWear</span>
            </h1>
            <p className="hero-description">
              Discover premium fashion that defines your personality. 
              Shop the latest trends and timeless classics.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now <FaArrowRight />
              </Link>
              <Link to="/products?sort=newest" className="btn btn-outline btn-lg">
                New Arrivals
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-image-card">
              <div className="hero-product-showcase">
                <div className="showcase-badge">Trending</div>
                <div className="showcase-content">
                  <h3>Premium Collection</h3>
                  <p>Starting at ₹1,999</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by Category</h2>
            <p>Explore our curated collections</p>
          </div>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <Link 
                to={category.link} 
                key={index} 
                className="category-card-modern"
                style={{ background: category.gradient }}
              >
                <div className="category-content">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="category-arrow">
                    <FaArrowRight />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="promo-banner">
        <div className="container">
          <div className="promo-content">
            <div className="promo-text">
              <span className="promo-label">Limited Time Offer</span>
              <h2>Flat 40% Off on All Products</h2>
              <p>Don't miss out on our biggest sale of the season!</p>
            </div>
            <Link to="/products" className="btn btn-primary btn-lg promo-btn">
              Shop Now <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <p>Handpicked favorites just for you</p>
          </div>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
          <div className="section-footer">
            <Link to="/products" className="btn btn-outline">
              View All Products <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Join the UrbanWear Community</h2>
            <p>Get exclusive access to new arrivals, special offers, and style tips</p>
            <div className="cta-actions">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="cta-input"
              />
              <button className="btn btn-primary">Subscribe</button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomeModern;
