# UrbanWear Co. - Frontend

Modern React-based e-commerce frontend for UrbanWear Co. clothing retail platform.

## Features

### Customer Features
- Browse and search products
- Filter by category, size, color, and price
- View product details
- Add items to cart
- Checkout and payment
- Track orders
- Manage profile

### Admin Features
- Dashboard with analytics
- Product management (CRUD)
- Order management
- Inventory tracking
- Stock management

## Tech Stack

- React 18
- React Router v6
- Axios for API calls
- React Icons
- React Toastify for notifications
- Context API for state management

## Prerequisites

- Node.js 16+ and npm
- Backend microservices running on http://localhost:8080

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## Environment Setup

The frontend connects to the API Gateway at `http://localhost:8080`. 

To change the API URL, edit `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080';
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar.js
│   ├── PrivateRoute.js
│   └── AdminRoute.js
├── context/            # React Context providers
│   ├── AuthContext.js
│   └── CartContext.js
├── pages/              # Page components
│   ├── auth/          # Login & Register
│   ├── customer/      # Customer pages
│   └── admin/         # Admin pages
├── services/          # API service layer
│   ├── api.js
│   ├── authService.js
│   ├── productService.js
│   ├── cartService.js
│   ├── orderService.js
│   └── paymentService.js
├── App.js
└── index.js
```

## Available Routes

### Public Routes
- `/` - Home page
- `/products` - Product listing
- `/products/:id` - Product details
- `/login` - Login page
- `/register` - Registration page

### Customer Protected Routes
- `/cart` - Shopping cart
- `/checkout` - Checkout page
- `/orders` - Order history
- `/profile` - User profile

### Admin Protected Routes
- `/admin` - Admin dashboard
- `/admin/products` - Product management
- `/admin/orders` - Order management
- `/admin/inventory` - Inventory management

## Authentication

The app uses JWT authentication. Tokens are stored in localStorage and automatically attached to API requests.

### Login Credentials

**Customer Account:**
- Register a new account at `/register`

**Admin Account:**
- Use admin credentials provided by backend

## Features Implementation

### State Management
- **AuthContext**: Manages user authentication state
- **CartContext**: Manages shopping cart state

### API Integration
All API calls go through the API Gateway at port 8080, which routes to:
- Auth Service (8081)
- Product Service (8082)
- Cart Service (8083)
- Order Service (8084)
- Payment Service (8085)

### Protected Routes
- `PrivateRoute`: Requires authentication
- `AdminRoute`: Requires admin role

## Styling

The app uses custom CSS with a modern, responsive design:
- Mobile-first approach
- Flexbox and Grid layouts
- Smooth transitions and hover effects
- Consistent color scheme (primary: #667eea)

## Development

```bash
# Start development server (runs on port 3000)
npm start

# Run tests
npm test

# Build for production
npm run build
```

## Production Deployment

1. Build the production bundle:
```bash
npm run build
```

2. Serve the `build` folder using a static server or deploy to:
   - Netlify
   - Vercel
   - AWS S3 + CloudFront
   - Nginx

3. Update API_BASE_URL to production API Gateway URL

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### CORS Issues
Ensure the API Gateway has CORS configured for your frontend URL.

### Authentication Errors
Check that JWT tokens are being sent in the Authorization header.

### API Connection Issues
Verify that all backend microservices are running and registered with Eureka.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

© 2026 UrbanWear Co. All rights reserved.
