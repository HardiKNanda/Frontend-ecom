# UrbanWear Co. Frontend - Setup Guide

## Quick Start

### Step 1: Install Dependencies

```bash
cd urbanwear-frontend
npm install
```

### Step 2: Verify Backend is Running

Make sure all backend microservices are running:
- Eureka Server: http://localhost:8761
- API Gateway: http://localhost:8080

Check Eureka dashboard to ensure all services are registered.

### Step 3: Start Frontend

```bash
npm start
```

The app will open at http://localhost:3000

## First Time Setup

### 1. Create Admin Account (Backend)

Since admin accounts can only be created through the backend, you need to:

Option A: Use backend API directly
```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@urbanwear.com",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

Option B: Manually insert into database
```sql
INSERT INTO users (name, email, password, role) 
VALUES ('Admin', 'admin@urbanwear.com', '$2a$10$...', 'ADMIN');
```

### 2. Create Customer Account

Register through the frontend:
1. Go to http://localhost:3000/register
2. Fill in the registration form
3. Click "Register"
4. Login with your credentials

### 3. Add Sample Products (Admin)

1. Login as admin
2. Go to Admin Dashboard
3. Click "Manage Products"
4. Add sample products

## Testing the Application

### Customer Flow

1. **Browse Products**
   - Visit homepage
   - Click "Shop Now" or "Products" in navbar
   - Use filters to narrow down products

2. **Add to Cart**
   - Click on a product
   - Select quantity
   - Click "Add to Cart"

3. **Checkout**
   - Go to cart
   - Review items
   - Click "Proceed to Checkout"
   - Fill in shipping address
   - Select payment method
   - Place order

4. **Track Orders**
   - Go to "Orders" in navbar
   - View order status

### Admin Flow

1. **Dashboard**
   - Login as admin
   - View statistics
   - Access management sections

2. **Manage Products**
   - Add new products
   - Edit existing products
   - Delete products
   - Update stock levels

3. **Manage Orders**
   - View all orders
   - Update order status
   - Track deliveries

4. **Manage Inventory**
   - Monitor stock levels
   - Update quantities
   - View low stock alerts

## Configuration

### API Endpoint

Edit `src/services/api.js` to change the backend URL:

```javascript
const API_BASE_URL = 'http://localhost:8080';
```

### CORS Configuration

Ensure your API Gateway has CORS enabled for http://localhost:3000:

```yaml
# API Gateway application.yml
spring:
  cloud:
    gateway:
      globalcors:
        corsConfigurations:
          '[/**]':
            allowedOrigins: 
              - "http://localhost:3000"
            allowedMethods:
              - GET
              - POST
              - PUT
              - DELETE
              - OPTIONS
            allowedHeaders: "*"
            allowCredentials: true
```

## Common Issues

### Issue 1: Cannot connect to backend

**Solution:**
- Check if API Gateway is running on port 8080
- Verify all services are registered in Eureka
- Check browser console for CORS errors

### Issue 2: Login fails

**Solution:**
- Verify user exists in database
- Check if Auth Service is running
- Ensure JWT secret matches between frontend and backend

### Issue 3: Cart not updating

**Solution:**
- Check if Cart Service is running
- Verify user is authenticated
- Check browser console for errors

### Issue 4: Products not loading

**Solution:**
- Verify Product Service is running
- Check if products exist in database
- Ensure service is registered with Eureka

## Development Tips

### Hot Reload

The development server supports hot reload. Changes to code will automatically refresh the browser.

### React DevTools

Install React Developer Tools browser extension for debugging:
- Chrome: https://chrome.google.com/webstore
- Firefox: https://addons.mozilla.org/en-US/firefox/

### API Debugging

Use browser DevTools Network tab to inspect API calls:
1. Open DevTools (F12)
2. Go to Network tab
3. Filter by XHR
4. Click on requests to see details

## Production Build

### Build

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

### Test Production Build Locally

```bash
# Install serve globally
npm install -g serve

# Serve the build folder
serve -s build -l 3000
```

### Deploy

Deploy the `build` folder to your hosting service:

**Netlify:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=build
```

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

## Next Steps

1. Add more products through admin panel
2. Test complete customer journey
3. Customize styling in CSS files
4. Add product images
5. Configure email notifications
6. Set up payment gateway (Stripe/Razorpay)

## Support

For issues or questions:
1. Check backend logs
2. Check browser console
3. Verify all services are running
4. Check Eureka dashboard

Happy coding! 🚀
