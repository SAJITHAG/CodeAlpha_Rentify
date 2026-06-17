# 🏠 Rentify – Smart Rental Marketplace

> **"Why buy when you can rent?"**

A full-stack MERN e-commerce platform where users can rent products (laptops, cameras, gaming consoles, instruments, fashion, tools, books, bicycles) for a chosen duration — instead of purchasing them.

---

## 📁 Project Structure

```
rentify/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Profile
│   │   ├── productController.js# CRUD, Reviews, Wishlist
│   │   ├── cartController.js   # Cart management
│   │   └── orderController.js  # Orders & email notifications
│   ├── middleware/
│   │   └── auth.js             # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   └── orderRoutes.js
│   ├── server.js               # Express entry point
│   ├── seed.js                 # Sample data seeder
│   ├── .env                    # Environment variables
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── ProductCard.js
    │   ├── context/
    │   │   ├── AuthContext.js  # Auth state + login/register/logout
    │   │   └── CartContext.js  # Cart state globally
    │   ├── pages/
    │   │   ├── Home.js         # Hero, categories, featured
    │   │   ├── Products.js     # Browse with filters & search
    │   │   ├── ProductDetail.js# Detail, date picker, cost calc, reviews
    │   │   ├── Cart.js         # Cart items + order summary
    │   │   ├── Dashboard.js    # User rental dashboard
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   └── Admin.js        # Admin: manage products & orders
    │   ├── utils/
    │   │   └── api.js          # Axios instance with JWT interceptor
    │   ├── App.js              # Routes + providers
    │   ├── App.css             # Full dark-theme stylesheet
    │   └── index.js            # React entry point
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

---

### 1. Clone & Install

```bash
# Backend
cd rentify/backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure Environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/rentify
JWT_SECRET=rentify_super_secret_jwt_key_2024
JWT_EXPIRE=7d

# Optional: Nodemailer (for booking confirmation emails)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

> For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

---

### 3. Seed the Database

```bash
cd backend
node seed.js
```

This creates:
| Role  | Email                | Password  |
|-------|----------------------|-----------|
| Admin | admin@rentify.com    | admin123  |
| User  | user@rentify.com     | user123   |

And inserts **12 sample products** across all categories.

---

### 4. Run the App

```bash
# Terminal 1 – Backend
cd backend
npm run dev       # uses nodemon (auto-restart)
# OR
npm start

# Terminal 2 – Frontend
cd frontend
npm start
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

---

## 🌐 API Endpoints

### Auth
| Method | Route               | Access  | Description        |
|--------|---------------------|---------|--------------------|
| POST   | /api/auth/register  | Public  | Register user      |
| POST   | /api/auth/login     | Public  | Login user         |
| GET    | /api/auth/profile   | Private | Get profile        |
| PUT    | /api/auth/profile   | Private | Update profile     |

### Products
| Method | Route                        | Access  | Description          |
|--------|------------------------------|---------|----------------------|
| GET    | /api/products                | Public  | Get all (with filter)|
| GET    | /api/products/:id            | Public  | Get single + booked  |
| POST   | /api/products                | Admin   | Create product       |
| PUT    | /api/products/:id            | Admin   | Update product       |
| DELETE | /api/products/:id            | Admin   | Delete product       |
| POST   | /api/products/:id/review     | Private | Add review           |
| POST   | /api/products/:id/wishlist   | Private | Toggle wishlist      |

### Cart
| Method | Route            | Access  | Description      |
|--------|------------------|---------|------------------|
| GET    | /api/cart        | Private | Get cart         |
| POST   | /api/cart        | Private | Add item         |
| DELETE | /api/cart/:itemId| Private | Remove item      |
| DELETE | /api/cart        | Private | Clear cart       |

### Orders
| Method | Route                    | Access  | Description        |
|--------|--------------------------|---------|--------------------|
| POST   | /api/orders              | Private | Place order        |
| GET    | /api/orders/my           | Private | My orders          |
| PUT    | /api/orders/:id/cancel   | Private | Cancel order       |
| GET    | /api/orders              | Admin   | All orders         |
| PUT    | /api/orders/:id/status   | Admin   | Update status      |

---

## ✅ Features Implemented

- 🔐 JWT Authentication (register, login, protected routes)
- 🛍️ Product listings with category, search, sort, condition filters
- 📅 Smart rental date picker with auto cost calculation
- 🛒 Cart with rental date ranges per item
- 💰 Security deposit + rent breakdown
- 📦 Order placement with availability decrement
- 🚫 Booked date display (availability checker)
- ⭐ Product reviews & star ratings
- ❤️ Wishlist toggle
- 📊 User rental dashboard (active / upcoming / history)
- ⚙️ Admin panel (add/edit/delete products, update order status)
- 📧 Booking confirmation email via Nodemailer
- 📱 Fully responsive dark-theme UI

---

## 🛠️ Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Frontend     | React 18, React Router v6, Axios  |
| Styling      | Custom CSS (dark theme)           |
| Backend      | Node.js, Express.js               |
| Database     | MongoDB, Mongoose                 |
| Auth         | JWT + bcryptjs                    |
| Email        | Nodemailer                        |
| Toasts       | react-hot-toast                   |

---

## 👨‍💻 Internship Project by
**Sajitha** – MERN Stack Internship