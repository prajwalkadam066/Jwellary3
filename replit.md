# Mrugaya Jewelry E-commerce Platform

## Project Overview
A full-stack jewelry e-commerce platform built for traditional Maharashtrian jewelry. The application features a React frontend with Express.js backend, flexible storage options (JSON or MySQL), and payment integration.

## Architecture
- **Frontend**: React 18 with TypeScript, Wouter for routing, TailwindCSS + Shadcn UI
- **Backend**: Express.js with TypeScript, Drizzle ORM
- **Storage**: JSON file storage (default) or MySQL database (optional)
- **Payment**: Razorpay integration (API keys needed)
- **State Management**: TanStack Query with server persistence

## Recent Changes

### Authentication System Fix (October 3, 2025 - Latest)
Successfully fixed authentication system to work with JSON storage:

**Changes Made:**
- ✅ **Auth Endpoints Fixed**: Updated `/api/auth/register` and `/api/auth/login` to use storage interface instead of direct database access
- ✅ **JSON Storage Enhanced**: Added support for password hashing and OAuth fields (provider, providerId, googleId, facebookId)
- ✅ **File Cleanup**: Removed duplicate/unused files (LoginPage.tsx, Auth0LoginPage.tsx, CustomLoginPage.tsx, AuthContext.tsx)
- ✅ **Authentication Tested**: Both registration and login working correctly with JSON storage
- ✅ **Security**: Password hashing with bcrypt, JWT token authentication

**Authentication Flow:**
- Email/password registration and login fully functional
- Passwords stored as bcrypt hashes in data.json
- JWT tokens issued on successful authentication
- Frontend uses NewLoginPage.tsx with NewAuthContext.tsx for auth state management

### Fresh GitHub Import - Replit Environment Setup (October 3, 2025)
Successfully completed fresh GitHub import and Replit environment setup:

**Application Status:**
- ✅ **Server Running**: Express + Vite dev server running on port 5000
- ✅ **Frontend Verified**: Homepage displaying correctly with Mrugaya Jewellery branding
- ✅ **Storage Active**: JSON file storage (`data.json`) working with existing user data
- ✅ **Port Configuration**: Correctly configured for port 5000 (0.0.0.0:5000)
- ✅ **Proxy Support**: Vite configured with `host: true` and `allowedHosts: true` for Replit proxy

**Configuration Verified:**
1. **Workflow**: "Start application" configured with `npm run dev` on port 5000 (webview output)
2. **Deployment**: Autoscale deployment configured with `npm run build` and `npm run start`
3. **Storage**: JSON storage active (no database required) - data persists in `data.json`
4. **Vite HMR**: Configured with clientPort 443 and port 5000 for Replit compatibility
5. **Dependencies**: All npm packages installed and working correctly

**Current Data State:**
- Users: 4 users with order history loaded from data.json
- Products: Empty (can be populated via seed data or admin interface)
- Categories: Empty (can be populated via seed data or admin interface)
- Note: Seed file (server/seed.ts) available but requires database setup

**Storage Options:**
The application now supports two storage backends:

1. **JSON File Storage (Current Default)**
   - No database setup required
   - Data persists in `data.json` file
   - Perfect for development and testing
   - Automatically used when MySQL credentials not set

2. **MySQL Database (Optional)**
   - Available when MySQL credentials are configured
   - Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE environment variables
   - Application automatically switches to MySQL when detected
   - See MYSQL_SETUP_INSTRUCTIONS.md for details

**Tech Stack Verified:**
- Backend: Express.js + TypeScript on port 5000, Vite dev middleware
- Frontend: React 18 + TypeScript, Wouter routing, Shadcn UI + TailwindCSS
- Storage: JSON file storage (default) or MySQL with Drizzle ORM (optional)
- Auth: JWT + Passport.js (Google, Facebook OAuth support)
- State: TanStack Query for data fetching with server persistence

### Categories Page Banner Enhancement (September 30, 2025)
- ✅ **Full Screen Banner**: Increased banner height from h-96 to h-screen to match home hero section
- ✅ **Navbar Clearance**: Added pt-20 padding to prevent text from being cut by navbar
- ✅ **Theme Matching**: Updated font colors to amber/gold theme (text-amber-100, text-amber-200, text-amber-300)
- ✅ **Backdrop Blur**: Implemented backdrop-blur-lg effect on text containers for enhanced readability
- ✅ **Visual Enhancements**: Added dark gradient overlay and elegant badge design with blur effects
- ✅ **Text Shadows**: Enhanced drop shadows for crystal-clear text visibility on any background

### Auth0 Integration + WhatsApp Chat (August 19, 2025)
- ✅ **Auth0 Integration**: Successfully integrated Auth0 authentication with Google, Facebook, and contact-based login
- ✅ **Product Card Redesign**: Implemented modern rectangular product cards with dual buttons (Buy Now/Add to Cart)
- ✅ **Authentication Flow**: Added authentication-required flow for cart and purchase actions
- ✅ **Categories Page**: Created comprehensive categories page with circular product images for jewelry collections
- ✅ **WhatsApp Integration**: Replaced generic chat with WhatsApp functionality and welcome message
- ✅ **Navigation Enhancement**: "View All Collections" button now navigates to categories page with clickable category items

## Data Storage

### JSON Storage (Current)
Data is stored in `data.json` with the following structure:
- **users**: Customer information and orders
- **products**: Product catalog
- **categories**: Category hierarchy
- **counters**: Auto-increment counters for IDs

### MySQL Option (Available)
To switch to MySQL, configure these environment variables:
- `MYSQL_HOST` - MySQL server hostname
- `MYSQL_USER` - MySQL username
- `MYSQL_PASSWORD` - MySQL password
- `MYSQL_DATABASE` - Database name
- `MYSQL_PORT` - MySQL port (default: 3306)

Then run `npm run db:push` to create the database schema.

## API Endpoints
- `/api/products` - Product catalog
- `/api/categories` - Category management
- `/api/cart` - Shopping cart operations
- `/api/favorites` - User favorites
- `/api/orders` - Order management
- `/api/create-order` - Payment order creation
- `/api/verify-payment` - Payment verification
- `/api/search` - Product search

## Environment Variables
**Optional:**
- `MYSQL_*` - MySQL database credentials (switches from JSON to MySQL storage)
- `RAZORPAY_KEY_ID` - Razorpay payment gateway key
- `RAZORPAY_SECRET_KEY` - Razorpay secret for signature verification
- `VITE_RAZORPAY_KEY_ID` - Frontend Razorpay key
- `GOOGLE_CLIENT_ID` - Google OAuth (optional)
- `GOOGLE_CLIENT_SECRET` - Google OAuth (optional)
- `FACEBOOK_APP_ID` - Facebook OAuth (optional)
- `FACEBOOK_APP_SECRET` - Facebook OAuth (optional)
- `SESSION_SECRET` - Session management secret

## Technology Stack
- Node.js 20
- React 18 + TypeScript
- Express.js
- Drizzle ORM (for MySQL option)
- JSON file storage (default) or MySQL
- TailwindCSS + Shadcn UI
- Wouter (routing)
- Razorpay (payments)
- TanStack Query (data fetching)

## User Preferences
- Professional, direct communication
- Focus on security and data integrity
- Flexible storage options (JSON or database)
- Comprehensive error handling
- No database setup required by default

## Next Steps for Production
1. Configure payment API keys (Razorpay)
2. Consider switching to MySQL for production scale
3. Add order tracking and management enhancements
4. Set up email notifications
5. Implement inventory management
6. Add product reviews system
