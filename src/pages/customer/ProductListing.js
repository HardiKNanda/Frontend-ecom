import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import NavbarModern from '../../components/NavbarModern';
import Footer from '../../components/Footer';
import ProductCard from '../../components/ProductCard';
import { ProductGridSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';
import { productService } from '../../services/productService';
import { cartService } from '../../services/cartService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FaFilter, FaTimes } from 'react-icons/fa';
import './ProductListingModern.css';

const ProductListing = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState({
    gender: searchParams.get('gender') || '',
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    size: '',
    color: '',
  });

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    setFilters({
      gender: searchParams.get('gender') || '',
      category: searchParams.get('category') || '',
      search: searchParams.get('search') || '',
      minPrice: '',
      maxPrice: '',
      size: '',
      color: '',
    });
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await productService.getAllProducts(filters);
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }
    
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

  const clearFilters = () => {
    setFilters({
      gender: '',
      category: '',
      search: '',
      minPrice: '',
      maxPrice: '',
      size: '',
      color: '',
    });
  };

  return (
    <div className="product-listing-modern">
      <NavbarModern />
      
      <div className="listing-container">
        <aside className={`filters-sidebar ${showMobileFilters ? 'mobile-open' : ''}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            <button 
              className="close-filters-btn"
              onClick={() => setShowMobileFilters(false)}
            >
              <FaTimes />
            </button>
          </div>

          <div className="filter-section">
            <label className="filter-label">Gender</label>
            <select name="gender" value={filters.gender} onChange={handleFilterChange} className="filter-select">
              <option value="">All</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-label">Category</label>
            <select name="category" value={filters.category} onChange={handleFilterChange} className="filter-select">
              <option value="">All</option>
              <option value="T-Shirts">T-Shirts</option>
              <option value="Jackets">Jackets</option>
              <option value="Hoodies">Hoodies</option>
              <option value="Jeans">Jeans</option>
              <option value="Shoes">Shoes</option>
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-label">Size</label>
            <select name="size" value={filters.size} onChange={handleFilterChange} className="filter-select">
              <option value="">All</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-label">Price Range</label>
            <div className="price-inputs">
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="Min"
                className="filter-input"
              />
              <span>-</span>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="Max"
                className="filter-input"
              />
            </div>
          </div>

          <button onClick={clearFilters} className="btn btn-outline clear-filters-btn">
            Clear All Filters
          </button>
        </aside>

        <main className="products-main-modern">
          <div className="products-header">
            <div>
              <h2>
                {filters.search ? `Search results for "${filters.search}"` : 
                 filters.category ? filters.category : 'All Products'}
              </h2>
              <p className="products-count">{products.length} products found</p>
            </div>
            <button 
              className="mobile-filter-btn"
              onClick={() => setShowMobileFilters(true)}
            >
              <FaFilter /> Filters
            </button>
          </div>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState 
              type="search"
              title="No products found"
              message="Try adjusting your filters or search terms"
              actionText="Clear Filters"
              onAction={clearFilters}
            />
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default ProductListing;
