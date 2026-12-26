# PixelMart – Client

The frontend application of PixelMart, a full-stack digital marketplace for discovering, purchasing, and selling digital products.

## Live Demo

**Frontend:** https://pixelmartservice.netlify.app

## Repository

https://github.com/mahadihasanph14-tech/PixelMart-Client

## Features

- Responsive and modern user interface.
- User authentication and authorization.
- Buyer, Seller, and Admin dashboards.
- Product browsing and category filtering.
- Product search and exploration.
- Shopping cart and wishlist.
- Product comparison.
- Stripe checkout integration.
- Order history and order management.
- Digital product downloads.
- Product reviews and ratings.
- Seller profile and product management.
- Admin dashboard and management tools.
- AI-powered product recommendations.
- Sales analytics and interactive charts.

## Technology Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React
- Sonner
- Better Auth

## Installation

Clone the repository:

```bash
git clone https://github.com/mahadihasanph14-tech/PixelMart-Client.git
```

Navigate to the project:

```bash
cd PixelMart-Client
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000

MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=pixelmart

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
```

Replace placeholder values with your actual configuration.

## Run Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

## Production Build

```bash
npm run build
npm start
```

## Deployment

The frontend is deployed on Netlify.

**Live URL:** https://pixelmartservice.netlify.app

## Backend

PixelMart Client communicates with the PixelMart Express API.

**Backend Repository:** https://github.com/mahadihasanph14-tech/PixelMart-Server

**Backend API:** https://pixelmart-server-v2ib.onrender.com

## Security

- Never commit `.env` or `.env.local` files.
- Keep authentication secrets and database credentials private.
- Configure production environment variables through Netlify.

## Project

**PixelMart – Digital Marketplace**
