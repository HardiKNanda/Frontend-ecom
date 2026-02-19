import React from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaBox, FaSearch, FaExclamationTriangle } from 'react-icons/fa';
import './EmptyState.css';

const EmptyState = ({ 
  type = 'default', 
  title, 
  message, 
  actionText, 
  actionLink,
  onAction 
}) => {
  const getIcon = () => {
    switch (type) {
      case 'cart':
        return <FaShoppingBag />;
      case 'orders':
        return <FaBox />;
      case 'search':
        return <FaSearch />;
      case 'error':
        return <FaExclamationTriangle />;
      default:
        return <FaBox />;
    }
  };

  const getDefaultContent = () => {
    switch (type) {
      case 'cart':
        return {
          title: 'Your cart is empty',
          message: 'Looks like you haven\'t added anything to your cart yet.',
          actionText: 'Start Shopping',
          actionLink: '/products'
        };
      case 'orders':
        return {
          title: 'No orders yet',
          message: 'You haven\'t placed any orders. Start shopping to see your orders here.',
          actionText: 'Browse Products',
          actionLink: '/products'
        };
      case 'search':
        return {
          title: 'No results found',
          message: 'We couldn\'t find any products matching your search. Try different keywords.',
          actionText: 'Clear Search',
          actionLink: '/products'
        };
      default:
        return {
          title: 'Nothing here',
          message: 'There\'s nothing to display at the moment.',
          actionText: 'Go Home',
          actionLink: '/'
        };
    }
  };

  const defaults = getDefaultContent();
  const finalTitle = title || defaults.title;
  const finalMessage = message || defaults.message;
  const finalActionText = actionText || defaults.actionText;
  const finalActionLink = actionLink || defaults.actionLink;

  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {getIcon()}
      </div>
      <h3 className="empty-state-title">{finalTitle}</h3>
      <p className="empty-state-message">{finalMessage}</p>
      {(finalActionText && (finalActionLink || onAction)) && (
        onAction ? (
          <button onClick={onAction} className="btn btn-primary">
            {finalActionText}
          </button>
        ) : (
          <Link to={finalActionLink} className="btn btn-primary">
            {finalActionText}
          </Link>
        )
      )}
    </div>
  );
};

export default EmptyState;
