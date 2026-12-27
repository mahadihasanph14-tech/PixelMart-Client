# PixelMart – Client

PixelMart is a modern digital marketplace designed to connect digital product creators and customers. Users can explore digital products, purchase downloadable resources, manage their orders, and sell their own digital products through personalized dashboards.

This repository contains the frontend application of PixelMart, built with Next.js, React, and TypeScript.

## 🚀 Live Demo

**Live Website:** https://pixelmartservice.netlify.app/

**Client Repository:** https://github.com/mahadihasanph14-tech/PixelMart-Client

**Server Repository:** https://github.com/mahadihasanph14-tech/PixelMart-Server

## ✨ Key Features

### Authentication
- User registration and login.
- Google Authentication support.
- Secure session management with Better Auth.
- Role-based dashboard access.
- Buyer, Seller, and Admin roles.

### Buyer Features
- Browse approved digital products.
- Search and explore products by category.
- View detailed product information.
- Add and remove products from wishlist.
- Add products to shopping cart.
- Compare multiple products.
- Purchase digital products through Stripe Checkout.
- View order history and payment status.
- Download purchased digital products.
- Submit product reviews and ratings.
- Manage personal profile.
- Receive AI-powered product recommendations.

### Seller Features
- Apply for seller access.
- Create and manage digital product listings.
- Upload and manage digital product information.
- Track customer orders.
- Monitor earnings and sales performance.
- Access seller analytics dashboard.
- Manage seller profile.
- View customer reviews.

### Admin Features
- Manage registered users.
- Manage user roles and account status.
- Review seller applications.
- Approve or reject product listings.
- Manage product categories.
- Monitor platform orders and activities.
- View platform analytics and statistics.

### AI-Powered Features
- Gemini-powered product recommendations.
- Personalized product discovery.

### UI & User Experience
- Modern SaaS-inspired marketplace interface.
- Responsive design for desktop, tablet, and mobile.
- Interactive dashboards.
- Product cards and category filtering.
- Recharts-based analytics visualizations.
- Loading and error states.
- Toast notifications for user feedback.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Next.js 15 | Frontend Framework |
| React 19 | UI Development |
| TypeScript | Type Safety |
| Tailwind CSS | Styling |
| Recharts | Analytics and Charts |
| Better Auth | Authentication |
| Stripe | Payment Integration |
| Lucide React | Icons |
| Sonner | Toast Notifications |

## 📁 Project Structure

```text
PixelMart-Client/
├── public/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── buyer/
│   │   ├── seller/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── register/
│   │   ├── products/
│   │   └── ...
│   ├── components/
│   ├── lib/
│   └── ...
├── .env.local
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mahadihasanph14-tech/PixelMart-Client.git
```

### 2. Navigate to the Project

```bash
cd PixelMart-Client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000

MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=pixelmart

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Replace the placeholder values with your actual credentials.

Never expose secret keys or commit environment files to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Open the application:

http://localhost:3000

### 6. Build for Production

```bash
npm run build
```

## 🔗 Backend Integration

The frontend communicates with the PixelMart Express backend through REST API requests.

**Development API URL:**

http://localhost:5000

**Production API URL:**

https://pixelmart-server-v2ib.onrender.com

The backend handles authentication verification, product management, cart operations, wishlist management, orders, payment processing, digital downloads, reviews, and analytics.

## 💳 Payment Integration

PixelMart integrates Stripe Checkout for secure digital product purchases.

The frontend communicates with the backend to initiate checkout sessions and handles the payment result through success and cancellation flows.

## 👥 User Roles

| Role | Access |
|---|---|
| Buyer | Browse, purchase, review, compare, and download digital products |
| Seller | Manage digital products, orders, earnings, and analytics |
| Admin | Manage users, sellers, products, categories, and platform analytics |

## 📸 Screenshots

Add project screenshots here after completing the final UI review.

- Home Page: ADD_HOMEPAGE_SCREENSHOT
- Product Exploration: ADD_EXPLORE_SCREENSHOT
- Product Details: ADD_PRODUCT_DETAILS_SCREENSHOT
- Buyer Dashboard: ADD_BUYER_DASHBOARD_SCREENSHOT
- Seller Dashboard: ADD_SELLER_DASHBOARD_SCREENSHOT
- Admin Dashboard: ADD_ADMIN_DASHBOARD_SCREENSHOT

## 🔮 Future Improvements

- Advanced product discovery and filtering.
- Enhanced seller analytics and reporting.
- Additional notification features.
- Improved product recommendation algorithms.
- Further performance and accessibility improvements.

## 👨‍💻 Developer

**Project:** PixelMart

**Type:** Digital Marketplace

**Frontend:** Next.js + React + TypeScript

**Backend:** Express.js + MongoDB

**Deployment:** Netlify

**Database:** MongoDB Atlas

**AI Integration:** Google Gemini

**Payment Integration:** Stripe

---

**PixelMart – Discover, Create, and Sell Digital Products.**
