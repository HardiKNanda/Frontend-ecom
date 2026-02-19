import React, { createContext, useState, useContext, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { productService } from '../services/productService';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(null);
      setCartCount(0);
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      const data = await cartService.getCart();
      
      // Enrich cart items with product details
      if (data && data.items && data.items.length > 0) {
        const enrichedItems = await Promise.all(
          data.items.map(async (item) => {
            try {
              const product = await productService.getProductById(item.productId);
              return {
                ...item,
                product: product,
                price: product.price,
                name: product.name,
                img: product.img
              };
            } catch (error) {
              console.error(`Failed to fetch product ${item.productId}:`, error);
              return {
                ...item,
                product: { name: 'Unknown Product', img: '/images/placeholder.jpg' },
                price: 0
              };
            }
          })
        );
        data.items = enrichedItems;
      }
      
      setCart(data);
      setCartCount(data.items?.length || 0);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const addToCart = async (productId, quantity = 1, size = null) => {
    try {
      await cartService.addToCart(productId, quantity, size);
      await fetchCart();
    } catch (error) {
      throw error;
    }
  };

  const updateCart = async (productId, quantity) => {
    try {
      await cartService.updateCartItem(productId, quantity);
      await fetchCart();
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await cartService.removeFromCart(productId);
      await fetchCart();
    } catch (error) {
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await cartService.clearCart();
      setCart(null);
      setCartCount(0);
    } catch (error) {
      throw error;
    }
  };

  const value = {
    cart,
    cartCount,
    addToCart,
    updateCart,
    removeFromCart,
    clearCart,
    refreshCart: fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
