import React from 'react';
import './LoadingSkeleton.css';

export const ProductCardSkeleton = () => (
  <div className="product-card-skeleton">
    <div className="skeleton skeleton-image"></div>
    <div className="skeleton skeleton-title"></div>
    <div className="skeleton skeleton-text"></div>
    <div className="skeleton skeleton-price"></div>
    <div className="skeleton skeleton-button"></div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
);

export const PageSkeleton = () => (
  <div className="page-skeleton">
    <div className="skeleton skeleton-header"></div>
    <div className="skeleton skeleton-content"></div>
    <div className="skeleton skeleton-content"></div>
  </div>
);

export default ProductCardSkeleton;
