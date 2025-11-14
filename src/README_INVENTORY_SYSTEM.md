# 📦 Inventory & Order Management System

A full-stack web application for small businesses to manage products, suppliers, customers, and orders with real-time analytics.

## 🏗️ Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│                 │      │                 │      │                 │
│  React Frontend │─────▶│  Local API      │─────▶│  Storage/DB     │
│  (Tailwind CSS) │      │  (Express/Node) │      │  (SQLite/Postgres)
│                 │◀─────│                 │◀─────│                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
  Client                   Server                   Database
```

## 🚀 Quick Start

### 1. Initialize Database

Click the **"Seed Database"** button on the login page to populate the database with sample data.

**Default Admin Credentials:**

- Email: `admin@inventory.com`
- Password: `admin123`

### 2. Login

Use the credentials above to access the system.

## 🔧 Tech Stack

### Frontend

- **React** - UI framework
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Charting library** - Data visualization
- **Component library** - Reusable UI components
- **Icons library** - UI icons
- **Toast notifications** - Non-blocking notifications

### Backend

- **Local API** - Simple server endpoints (e.g. Express/Node)
- **JWT** - Authentication tokens (when enabled)

### Database

- **Storage/DB** - Local or hosted database (SQLite/Postgres)

## 📊 Features

### 1. Authentication

- JWT-based secure login
- Password hashing with bcrypt
- Role-based access (Admin, Employee)
- Protected routes

### 2. Dashboard

- Total revenue overview
- Total orders count
- Product inventory count
- Low stock alerts
- Top 3 selling products
- Monthly revenue trends

### 3. Products Management

- ✅ Add, edit, delete products
- ✅ Track stock levels
- ✅ Associate with suppliers
- ✅ Category management
- ✅ Price tracking
- ✅ Search and filter
- ⚠️ Low stock warnings

### 4. Suppliers Management

- ✅ Add, edit, delete suppliers
- ✅ Contact information
- ✅ Email management
- ✅ Search functionality

### 5. Customers Management

- ✅ Add, edit, delete customers
- ✅ Contact details
- ✅ Email and phone tracking
- ✅ Search functionality

### 6. Orders Management

- ✅ Create multi-item orders
- ✅ Select customer
- ✅ Add multiple products
- ✅ Automatic total calculation
- ✅ Automatic stock reduction
- ✅ View order history
- ✅ Order details view
- ✅ Real-time stock validation

### 7. Analytics

- 📊 Bar chart: Top selling products
- 📈 Line chart: Monthly revenue trends
- 📉 Stock analysis
- 📊 Performance metrics
- 💰 Average revenue per order

## 🗄️ Data Model

### Users

- `user_id`: Unique identifier
- `name`: User's full name
- `email`: Login email (unique)
- `password`: Bcrypt hashed password
- `role`: Admin or Employee

### Suppliers

- `supplier_id`: Unique identifier
- `name`: Supplier company name
- `contact`: Phone number
- `email`: Contact email

### Products

- `product_id`: Unique identifier
- `name`: Product name
- `category`: Product category
- `price`: Unit price
- `stock`: Available quantity
- `supplier_id`: Reference to supplier

### Customers

- `customer_id`: Unique identifier
- `name`: Customer name
- `email`: Customer email
- `phone`: Contact phone

### Orders

- `order_id`: Unique identifier
- `customer_id`: Reference to customer
- `order_date`: Timestamp
- `total_amount`: Calculated total

### Order Items

- `order_item_id`: Unique identifier
- `order_id`: Reference to order
- `product_id`: Reference to product
- `quantity`: Number of units

## 🔐 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Products

- `GET /api/products` - Fetch all products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Suppliers

- `GET /api/suppliers` - Fetch all suppliers
- `POST /api/suppliers` - Create supplier
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

### Customers

- `GET /api/customers` - Fetch all customers
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Orders

- `GET /api/orders` - Fetch all orders with details
- `POST /api/orders` - Create order (auto-updates stock)
- `GET /api/orders/:id` - Fetch single order details

### Analytics

- `GET /api/dashboard` - Fetch analytics data
  - Total revenue
  - Total orders
  - Stock alerts
  - Top products
  - Monthly revenue

### Utilities

- `POST /api/seed` - Initialize database with sample data

## 💡 Business Logic

### Order Creation Flow

1. User selects customer
2. User adds products with quantities
3. System validates stock availability
4. System calculates total amount
5. System creates order record
6. System creates order item records
7. **System automatically reduces product stock**
8. Order confirmation returned

### Stock Management

- Real-time stock validation before order creation
- Automatic stock reduction on order placement
- Low stock alerts when stock < 10 units
- Prevents overselling with validation

### Analytics Calculations

- **Top Products**: Aggregates order items by product
- **Monthly Revenue**: Groups orders by month
- **Stock Alerts**: Filters products with stock < 10
- **Average Order Value**: Total revenue / Total orders

## 🎨 UI Design

### Color Scheme

- Primary: Blue (#3b82f6)
- Success: Green (#10b981)
- Warning: Yellow (#fbbf24)
- Danger: Red (#ef4444)
- Gray Scale: From #f9fafb to #111827

### Layout

- **Sidebar Navigation**: Collapsible with icons
- **Top Navbar**: User profile and page title
- **Cards**: Clean white cards with shadows
- **Tables**: Responsive with hover effects
- **Forms**: Modal dialogs for CRUD operations

## 🔒 Security

### Password Security

- Passwords hashed with bcrypt (10 rounds)
- Never stored in plain text
- Secure comparison during login

### JWT Authentication

- Token-based authentication
- Tokens stored in localStorage
- Protected API endpoints
- Automatic token validation

### Authorization

- Middleware checks JWT on protected routes
- Role-based access control ready
- Unauthorized requests rejected with 401

## 🧪 Sample Data

The seed function creates:

- **1 Admin User** (admin@inventory.com)
- **2 Suppliers** (Tech Supplies Co., Office Solutions Ltd.)
- **6 Products** (Laptops, Mice, Chairs, Hubs, Desks, Keyboards)
- **2 Customers** (John Smith, Sarah Johnson)
- **1 Sample Order** with 2 items

## 🚀 Deployment Notes

### Environment Variables

- `JWT_SECRET`: Secret key for JWT signing (auto-generated if not set)
- API connection handled via local endpoints (see `/api`)

### Database Limitations

⚠️ **Important**: The demo uses an in-memory key/value store and local API endpoints. This setup is intended
for development and demos only and is NOT suitable for production or storing sensitive user data. For
production you'll want a proper relational database (e.g., Postgres) and a backend service to manage data
and authentication.

## 📝 Usage Tips

### Creating an Order

1. Navigate to Orders page
2. Click "Create Order"
3. Select a customer
4. Click "Add Item" to add products
5. Select product and quantity
6. Add more items as needed
7. Review total amount
8. Click "Create Order"

### Monitoring Stock

1. Check Dashboard for stock alerts
2. Red badges indicate low stock (< 10)
3. Navigate to Products to update stock levels
4. Edit products to increase inventory

### Viewing Analytics

1. Navigate to Analytics page
2. View key metrics at top
3. Analyze top selling products chart
4. Review monthly revenue trends
5. Check stock analysis section

## 🛠️ Customization

### Adding New Features

- All components are in `/components` directory
- API endpoints are expected at `/api` (or your chosen backend)
- Utility functions in `/utils` directory

### Styling

- Tailwind classes used throughout
- Global styles in `/styles/globals.css`
- UI components in `/components/ui`

### Database Schema

- Demo store uses simple key prefixes (e.g., `products:`, `orders:`) for quick prototyping
- Add new entity types by extending your backend storage schema and API
- Update API logic in your server implementation

## 📧 Support

For issues or questions about this system:

1. Check the console for error messages
2. Verify authentication token is valid
3. Ensure database is seeded
4. Check network requests in DevTools

## 🎯 Future Enhancements

Potential features to add:

- [ ] Invoice generation (PDF)
- [ ] Email notifications
- [ ] Barcode scanning
- [ ] Multi-location inventory
- [ ] Purchase orders to suppliers
- [ ] Returns and refunds
- [ ] User management UI
- [ ] Export data to Excel
- [ ] Advanced reporting
- [ ] Real-time notifications

---

**Built with ❤️ using React and Tailwind CSS**
