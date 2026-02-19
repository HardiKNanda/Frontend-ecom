import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { productService } from '../../services/productService';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const data = await productService.getAllProducts({ limit: 8 });
      setFeaturedProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: 'Men', image: '/images/men.jpg', link: '/products?gender=Men' },
    { name: 'Women', image: '/images/women.jpg', link: '/products?gender=Women' },
    { name: 'Kids', image: '/images/kids.jpg', link: '/products?gender=Kids' },
  ];

  return (
    <div className="home">
      <Navbar />
      
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to UrbanWear Co.</h1>
          <p>Discover the latest trends in fashion</p>
          <Link to="/products" className="cta-button">Shop Now</Link>
        </div>
      </section>

      <section className="categories">
        <h2>Shop by Category</h2>
        <div className="category-grid">
          {categories.map((category) => (
            <Link to={category.link} key={category.name} className="category-card">
              <div className="category-image">
                <h3>{category.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="featured-products">
        <h2>Featured Products</h2>
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <Link to={`/products/${product.id}`} key={product.id} className="product-card">
                <div className="product-image">
                  <img src={product.img || '/images/placeholder.jpg'} alt={product.name} />
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-brand">{product.brand}</p>
                  <p className="product-price">₹{product.price}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="footer">
        <p>&copy; 2026 UrbanWear Co. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
