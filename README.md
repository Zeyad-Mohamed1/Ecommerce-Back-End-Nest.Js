# E-Commerce Backend API

A full-featured e-commerce RESTful API built with **NestJS**, **MongoDB**, and **TypeScript**. Supports JWT authentication, Google OAuth 2.0, Stripe payments, Cloudinary image uploads, and bilingual localization (English/Arabic).

![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.1-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white)
![License](https://img.shields.io/badge/License-UNLICENSED-gray)

---

## Features

- **Authentication & Authorization** — JWT access/refresh tokens, role-based access (admin/user)
- **Google OAuth 2.0** — Sign in with Google, auto account creation
- **Product Catalog** — Full CRUD with filtering, search, pagination, and sorting
- **Categories & Sub-Categories** — Hierarchical product categorization
- **Brands** — Product brand management
- **Shopping Cart** — Add/update/remove items, coupon application, price calculations
- **Orders & Checkout** — Cash on delivery + Stripe card payments with webhook handling
- **Reviews & Ratings** — Product reviews with 1-5 star ratings
- **Wishlist** — User product wishlists
- **Coupons** — Discount coupons with expiration dates
- **Image Uploads** — Cloudinary integration (single/multiple file uploads)
- **Suppliers** — Supplier management
- **Product Requests** — Users can request unavailable products
- **Tax & Shipping** — Configurable tax and shipping rates
- **Email Notifications** — Order confirmations and password reset via Gmail SMTP
- **Internationalization (i18n)** — English and Arabic support
- **Security** — Helmet, rate limiting (10 req/min), bcrypt password hashing, CORS
- **Database Indexing** — Optimized MongoDB indexes on all frequently queried fields

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | NestJS 10 |
| Language | TypeScript 5 |
| Database | MongoDB + Mongoose 8 |
| Authentication | JWT + Passport.js |
| OAuth | Google OAuth 2.0 (passport-google-oauth20) |
| Payments | Stripe |
| File Storage | Cloudinary |
| Email | Nodemailer + Gmail SMTP |
| Validation | class-validator + class-transformer |
| i18n | nestjs-i18n |
| Security | Helmet, @nestjs/throttler, bcrypt |

---

## Project Structure

```
src/
├── auth/                  # Authentication (sign-up, sign-in, password reset, refresh tokens)
│   └── Dto/
├── oauth/                 # Google OAuth 2.0
│   └── strategies/
├── user/                  # User management (admin CRUD + user self-service)
│   ├── dto/
│   ├── guard/             # JWT AuthGuard
│   └── decorator/         # @Roles() decorator
├── product/               # Product catalog with filtering & pagination
│   └── dto/
├── category/              # Product categories
│   └── dto/
├── sub-category/          # Product sub-categories
│   └── dto/
├── brand/                 # Product brands
│   └── dto/
├── cart/                  # Shopping cart
│   └── dto/
├── order/                 # Orders & checkout (Stripe + cash)
│   └── dto/
├── review/                # Product reviews & ratings
│   └── dto/
├── wishlist/              # User product wishlists
│   └── dto/
├── coupon/                # Discount coupons
│   └── dto/
├── tax/                   # Tax & shipping configuration
│   └── dto/
├── suppliers/             # Supplier management
│   └── dto/
├── request-product/       # User product requests
│   └── dto/
├── upload-files/          # Cloudinary image uploads
├── common/
│   ├── base/              # Abstract BaseCrudService
│   ├── filters/           # HTTP exception filter
│   ├── interceptors/      # Response transform interceptor
│   ├── decorators/        # Custom decorators
│   ├── pipes/             # Custom pipes
│   └── helpers/           # API response, pagination, regex helpers
├── i18n/                  # Translations
│   ├── en/                # English translations
│   └── ar/                # Arabic translations
├── app.module.ts          # Root module
└── main.ts                # Bootstrap & middleware config
```

---

## Database Indexing

Optimized MongoDB indexes for all frequently queried fields:

| Collection | Indexes |
|-----------|---------|
| **Product** | `category`, `brand`, `subCategory`, `price`, `isDeleted`, `ratingsAverage` (desc), `sold` (desc), compound `{category, isDeleted}`, `{price, createdAt}`, text index on `{title, description}` |
| **Order** | `user`, `sessionId`, `isPaid`, `isDelivered`, compound `{user, createdAt}` |
| **Review** | `product`, `user`, unique compound `{product, user}` |
| **Cart** | unique `user` (one cart per user) |
| **Category** | `name`, `isDeleted` |
| **SubCategory** | `category`, `isDeleted`, compound `{category, isDeleted}` |
| **Brand** | `name`, `isDeleted` |
| **Coupon** | unique `name`, `expireDate` |
| **Suppliers** | `name` |
| **RequestProduct** | `user` |

---

## Prerequisites

- **Node.js** >= 18
- **MongoDB** (local or Atlas)
- **Cloudinary** account (for image uploads)
- **Stripe** account (for card payments)
- **Gmail** account with App Password (for email service)
- **Google Cloud Console** project (for OAuth 2.0)

---

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Zeyad-Mohamed1/Ecommerce-Back-End-Nest.Js.git
   cd Ecommerce-Back-End-Nest.Js
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your actual values (see [Environment Variables](#environment-variables) below).

4. **Start the development server**
   ```bash
   npm run start:dev
   ```

5. The API will be running at `http://localhost:3000/api`

---

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 3000) | No |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for JWT access tokens | Yes |
| `JWT_SECRET_REFRESHTOKEN` | Secret key for JWT refresh tokens | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 client secret | Yes |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL | Yes |
| `EMAIL_USERNAME` | Gmail address for SMTP | Yes |
| `EMAIL_PASSWORD` | Gmail App Password | Yes |
| `MAIL_USER` | Sender email address | Yes |
| `CLOUDINARY_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint secret | Yes |
| `CORS_ORIGIN` | Allowed CORS origin | No |
| `CSRF_SECRET` | CSRF protection secret | No |

---

## API Endpoints

All endpoints are prefixed with `/api`. Language can be set via `?lang=en|ar`, `Accept-Language` header, or `x-lang` header.

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/auth/sign-up` | Register a new user | Public |
| `POST` | `/v1/auth/sign-in` | Login with email & password | Public |
| `POST` | `/v1/auth/reset-password` | Request password reset (sends email code) | Public |
| `POST` | `/v1/auth/verify-code` | Verify password reset code | Public |
| `POST` | `/v1/auth/change-password` | Change password | Public |
| `POST` | `/v1/auth/refresh-token/:refresh_token` | Refresh access token | Private |
| `GET` | `/v1/auth/google/sign` | Initiate Google OAuth login | Public |
| `GET` | `/v1/auth/google/callback` | Google OAuth callback | Public |

### Users

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/user` | Create user | Admin |
| `GET` | `/v1/user` | Get all users (with pagination) | Admin |
| `GET` | `/v1/user/:id` | Get user by ID | Admin |
| `PATCH` | `/v1/user/:id` | Update user | Admin |
| `DELETE` | `/v1/user/:id` | Delete user | Admin |
| `GET` | `/v1/userMe` | Get own profile | User/Admin |
| `PATCH` | `/v1/userMe` | Update own profile | User/Admin |
| `DELETE` | `/v1/userMe` | Deactivate own account | User |

### Products

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/product` | Create product | Admin |
| `GET` | `/v1/product` | Get all products (filter, search, paginate) | Public |
| `GET` | `/v1/product/deleted` | Get all deleted products | Admin |
| `GET` | `/v1/product/:id` | Get product by ID | Public |
| `PATCH` | `/v1/product/:id` | Update product | Admin |
| `DELETE` | `/v1/product/:id` | Soft-delete product | Admin |
| `PATCH` | `/v1/product/:id/restore` | Restore deleted product | Admin |

**Query Parameters:** `keyword`, `category`, `page`, `limit`, `sort`, `fields`, `price[gte]`, `price[lte]`

### Categories

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/category` | Create category | Admin |
| `GET` | `/v1/category` | Get all categories | Public |
| `GET` | `/v1/category/deleted` | Get all deleted categories | Admin |
| `GET` | `/v1/category/:id` | Get category by ID | Public |
| `PATCH` | `/v1/category/:id` | Update category | Admin |
| `DELETE` | `/v1/category/:id` | Soft-delete category | Admin |
| `PATCH` | `/v1/category/:id/restore` | Restore deleted category | Admin |

### Sub-Categories

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/sub-category` | Create sub-category | Admin |
| `GET` | `/v1/sub-category` | Get all sub-categories | Public |
| `GET` | `/v1/sub-category/deleted` | Get all deleted sub-categories | Admin |
| `GET` | `/v1/sub-category/:id` | Get sub-category by ID | Public |
| `PATCH` | `/v1/sub-category/:id` | Update sub-category | Admin |
| `DELETE` | `/v1/sub-category/:id` | Soft-delete sub-category | Admin |
| `PATCH` | `/v1/sub-category/:id/restore` | Restore deleted sub-category | Admin |

### Brands

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/brand` | Create brand | Admin |
| `GET` | `/v1/brand` | Get all brands | Public |
| `GET` | `/v1/brand/deleted` | Get all deleted brands | Admin |
| `GET` | `/v1/brand/:id` | Get brand by ID | Public |
| `PATCH` | `/v1/brand/:id` | Update brand | Admin |
| `DELETE` | `/v1/brand/:id` | Soft-delete brand | Admin |
| `PATCH` | `/v1/brand/:id/restore` | Restore deleted brand | Admin |

### Shopping Cart

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/cart/:productId` | Add product to cart | User |
| `GET` | `/v1/cart` | Get my cart | User |
| `PATCH` | `/v1/cart/:productId` | Update cart item (quantity/color) | User |
| `DELETE` | `/v1/cart/:productId` | Remove product from cart | User |
| `POST` | `/v1/cart/coupon/:couponName` | Apply coupon to cart | User |
| `GET` | `/v1/cart/admin` | Get all carts | Admin |
| `GET` | `/v1/cart/admin/:userId` | Get user's cart | Admin |

### Orders & Checkout

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/cart/checkout/:paymentMethodType` | Create order (cash/card) | User |
| `PATCH` | `/v1/cart/checkout/:orderId/cash` | Confirm cash payment | Admin |
| `POST` | `/v1/checkout/session` | Stripe webhook handler | Stripe |
| `GET` | `/v1/order/user` | Get my orders | User |
| `GET` | `/v1/order/admin` | Get all orders | Admin |
| `GET` | `/v1/order/admin/:userId` | Get user's orders | Admin |

### Reviews

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/review` | Create product review | User |
| `GET` | `/v1/review/:productId` | Get reviews for product | Public |
| `PATCH` | `/v1/review/:id` | Update own review | User |
| `DELETE` | `/v1/review/:id` | Delete own review | User |
| `GET` | `/v1/dashboard/review/:id` | Get reviews by user | Admin |

### Wishlist

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/wishlist` | Add product to wishlist | User |
| `GET` | `/v1/wishlist` | Get my wishlist | User |
| `DELETE` | `/v1/wishlist/:productId` | Remove product from wishlist | User |
| `DELETE` | `/v1/wishlist` | Clear wishlist | User |

### Coupons

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/coupon` | Create coupon | Admin |
| `GET` | `/v1/coupon` | Get all coupons | Admin |
| `GET` | `/v1/coupon/:id` | Get coupon by ID | Admin |
| `PATCH` | `/v1/coupon/:id` | Update coupon | Admin |
| `DELETE` | `/v1/coupon/:id` | Delete coupon | Admin |

### Tax & Shipping

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/tax` | Create/update tax config | Admin |
| `GET` | `/v1/tax` | Get tax config | Admin |
| `DELETE` | `/v1/tax` | Reset tax config | Admin |

### Suppliers

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/suppliers` | Create supplier | Admin |
| `GET` | `/v1/suppliers` | Get all suppliers | Public |
| `GET` | `/v1/suppliers/:id` | Get supplier by ID | Public |
| `PATCH` | `/v1/suppliers/:id` | Update supplier | Admin |
| `DELETE` | `/v1/suppliers/:id` | Delete supplier | Admin |

### Product Requests

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/req-product` | Request a product | User |
| `GET` | `/v1/req-product` | Get all requests | Admin |
| `GET` | `/v1/req-product/:id` | Get single request | Admin/User |
| `PATCH` | `/v1/req-product/:id` | Update own request | User |
| `DELETE` | `/v1/req-product/:id` | Delete own request | User |

### Image Uploads

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/v1/image/upload` | Upload single image (PNG, max 500KB) | User/Admin |
| `POST` | `/v1/image/uploads` | Upload multiple images (up to 5) | Admin |

---

## Authentication Flow

### JWT Authentication
1. User registers or logs in via `/v1/auth/sign-up` or `/v1/auth/sign-in`
2. Server returns an **access token** (expires in 1 day) and a **refresh token** (expires in 7 days, max 5 refreshes)
3. Client includes the access token in the `Authorization: Bearer <token>` header
4. When the access token expires, use `/v1/auth/refresh-token/:token` to get a new pair

### Google OAuth 2.0
1. Redirect user to `/v1/auth/google/sign`
2. User authenticates with Google
3. Callback at `/v1/auth/google/callback` creates/finds the user and returns JWT tokens

### Password Reset
1. Request reset via `/v1/auth/reset-password` (sends 6-digit code to email)
2. Verify code via `/v1/auth/verify-code`
3. Set new password via `/v1/auth/change-password`

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Start in development mode (watch) |
| `npm run start:debug` | Start in debug mode (watch) |
| `npm run start:prod` | Start production build |
| `npm run build` | Compile TypeScript to dist/ |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage report |

---

## Stripe Webhook Setup

For local development with Stripe card payments:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/v1/checkout/session
```

---

## License

This project is UNLICENSED.
