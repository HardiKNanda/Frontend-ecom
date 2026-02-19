# UrbanWear Frontend - Complete Feature Test Script

Write-Host "=== UrbanWear Frontend Feature Testing ===" -ForegroundColor Cyan
Write-Host ""

# Check if backend services are running
Write-Host "Step 1: Checking Backend Services..." -ForegroundColor Yellow
Write-Host ""

$services = @(
    @{Name="API Gateway"; Port=8080; URL="http://localhost:8080"},
    @{Name="User Service"; Port=8000; URL="http://localhost:8000"},
    @{Name="Product Service"; Port=8083; URL="http://localhost:8083"},
    @{Name="Order Service"; Port=8010; URL="http://localhost:8010"},
    @{Name="Payment Service"; Port=8084; URL="http://localhost:8084"}
)

$allServicesRunning = $true

foreach ($svc in $services) {
    $connection = Get-NetTCPConnection -LocalPort $svc.Port -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "  [OK] $($svc.Name) is running" -ForegroundColor Green
    } else {
        Write-Host "  [X] $($svc.Name) is NOT running" -ForegroundColor Red
        $allServicesRunning = $false
    }
}

if (-not $allServicesRunning) {
    Write-Host ""
    Write-Host "[ERROR] Not all backend services are running!" -ForegroundColor Red
    Write-Host "Please start all services first." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Step 2: Testing API Endpoints..." -ForegroundColor Yellow
Write-Host ""

# Test API Gateway
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -Method Get -ErrorAction Stop
    Write-Host "  [OK] API Gateway is healthy" -ForegroundColor Green
} catch {
    Write-Host "  [!] API Gateway health check failed" -ForegroundColor Yellow
}

# Test Product Service through Gateway
try {
    $products = Invoke-RestMethod -Uri "http://localhost:8080/api/products" -Method Get -ErrorAction Stop
    Write-Host "  [OK] Product API working - Found $($products.Count) products" -ForegroundColor Green
} catch {
    Write-Host "  [X] Product API failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Step 3: Checking Frontend..." -ForegroundColor Yellow
Write-Host ""

$frontendPort = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
if ($frontendPort) {
    Write-Host "  [OK] Frontend is running on port 3001" -ForegroundColor Green
} else {
    Write-Host "  [!] Frontend is not running" -ForegroundColor Yellow
    Write-Host "  Starting frontend..." -ForegroundColor Cyan
    
    Push-Location "C:\Users\DELL\OneDrive\Desktop\E-com\urbanwear-frontend"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start"
    Pop-Location
    
    Write-Host "  Waiting for frontend to start..." -ForegroundColor Gray
    Start-Sleep -Seconds 15
}

Write-Host ""
Write-Host "=== Feature Checklist ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "PUBLIC PAGES:" -ForegroundColor Yellow
Write-Host "  [ ] Home Page - http://localhost:3001/" -ForegroundColor White
Write-Host "  [ ] Product Listing - http://localhost:3001/products" -ForegroundColor White
Write-Host "  [ ] Product Details - http://localhost:3001/products/1" -ForegroundColor White
Write-Host "  [ ] Login - http://localhost:3001/login" -ForegroundColor White
Write-Host "  [ ] Register - http://localhost:3001/register" -ForegroundColor White
Write-Host ""

Write-Host "CUSTOMER PAGES (Requires Login):" -ForegroundColor Yellow
Write-Host "  [ ] Cart - http://localhost:3001/cart" -ForegroundColor White
Write-Host "  [ ] Checkout - http://localhost:3001/checkout" -ForegroundColor White
Write-Host "  [ ] Orders - http://localhost:3001/orders" -ForegroundColor White
Write-Host "  [ ] Profile - http://localhost:3001/profile" -ForegroundColor White
Write-Host ""

Write-Host "ADMIN PAGES (Requires Admin Login):" -ForegroundColor Yellow
Write-Host "  [ ] Admin Dashboard - http://localhost:3001/admin" -ForegroundColor White
Write-Host "  [ ] Product Management - http://localhost:3001/admin/products" -ForegroundColor White
Write-Host "  [ ] Order Management - http://localhost:3001/admin/orders" -ForegroundColor White
Write-Host "  [ ] Inventory Management - http://localhost:3001/admin/inventory" -ForegroundColor White
Write-Host ""

Write-Host "=== Test Credentials ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "ADMIN:" -ForegroundColor Yellow
Write-Host "  Email: admin@urbanwear.com" -ForegroundColor White
Write-Host "  Password: admin123" -ForegroundColor White
Write-Host ""
Write-Host "CUSTOMER:" -ForegroundColor Yellow
Write-Host "  Email: customer@test.com" -ForegroundColor White
Write-Host "  Password: customer123" -ForegroundColor White
Write-Host ""

Write-Host "=== Manual Testing Guide ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. PUBLIC FEATURES:" -ForegroundColor Yellow
Write-Host "   - Browse products without login" -ForegroundColor Gray
Write-Host "   - View product details" -ForegroundColor Gray
Write-Host "   - Register new account" -ForegroundColor Gray
Write-Host "   - Login with existing account" -ForegroundColor Gray
Write-Host ""

Write-Host "2. CUSTOMER FEATURES:" -ForegroundColor Yellow
Write-Host "   - Add products to cart" -ForegroundColor Gray
Write-Host "   - Update cart quantities" -ForegroundColor Gray
Write-Host "   - Remove items from cart" -ForegroundColor Gray
Write-Host "   - Proceed to checkout" -ForegroundColor Gray
Write-Host "   - Place order" -ForegroundColor Gray
Write-Host "   - View order history" -ForegroundColor Gray
Write-Host "   - Update profile" -ForegroundColor Gray
Write-Host ""

Write-Host "3. ADMIN FEATURES:" -ForegroundColor Yellow
Write-Host "   - View dashboard statistics" -ForegroundColor Gray
Write-Host "   - Add new products" -ForegroundColor Gray
Write-Host "   - Edit existing products" -ForegroundColor Gray
Write-Host "   - Delete products" -ForegroundColor Gray
Write-Host "   - View all orders" -ForegroundColor Gray
Write-Host "   - Update order status" -ForegroundColor Gray
Write-Host "   - Manage inventory" -ForegroundColor Gray
Write-Host ""

Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "Frontend URL: http://localhost:3001" -ForegroundColor Green
Write-Host "API Gateway: http://localhost:8080" -ForegroundColor Green
Write-Host "Eureka Dashboard: http://localhost:8761" -ForegroundColor Green
Write-Host ""
Write-Host "Open your browser and start testing!" -ForegroundColor Yellow
Write-Host ""
