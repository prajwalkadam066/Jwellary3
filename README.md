# Mrugaya Jewellery E-commerce Platform

A modern full-stack e-commerce platform for traditional Maharashtrian jewelry, built with React, Express, and TypeScript.

## 🚀 Quick Start

This project is configured to run in the Replit environment.

### Running the Application

The application starts automatically with:
```bash
npm run dev
```

The server will start on port 5000 and serve both the backend API and frontend.

### Current Configuration

- **Storage**: Currently using JSON file storage (`data.json`) for development
- **Port**: 5000 (configured for Replit)
- **Host**: 0.0.0.0 (allows Replit proxy to work)

## 🗄️ Database Options

This application supports two storage options:

### 1. JSON File Storage (Current)
- Used by default when MySQL credentials are not configured
- Data stored in `data.json` file
- Perfect for development and testing
- No database setup required

### 2. MySQL Database
To use MySQL instead:

1. Set the following environment variables in Replit Secrets:
   - `MYSQL_HOST` - Your MySQL server hostname
   - `MYSQL_USER` - Your MySQL username
   - `MYSQL_PASSWORD` - Your MySQL password
   - `MYSQL_DATABASE` - Your database name
   - `MYSQL_PORT` - MySQL port (default: 3306)

2. The application will automatically detect these credentials and switch to MySQL storage

3. Run database migrations:
   ```bash
   npm run db:push
   ```

See `MYSQL_SETUP_INSTRUCTIONS.md` for detailed setup instructions.

## 📁 Project Structure

```
├── client/              # React frontend
│   └── src/
│       ├── pages/      # Application pages
│       ├── components/ # Reusable components
│       └── lib/        # Utilities and helpers
├── server/             # Express backend
│   ├── routes.ts       # API routes
│   ├── storage.ts      # Storage interface
│   ├── json-storage.ts # JSON file storage implementation
│   ├── database-storage.ts # MySQL storage implementation
│   └── db.ts          # Database connection
├── shared/             # Shared TypeScript schemas
└── sql/               # SQL setup scripts (for MySQL)
```

## 🛠️ Technologies

- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Node.js
- **Database**: MySQL (optional) or JSON file storage
- **ORM**: Drizzle ORM
- **Build Tool**: Vite
- **State Management**: TanStack Query

## 🌟 Features

- Traditional Maharashtrian jewelry catalog
- Product browsing by category and subcategory
- Shopping cart functionality
- User authentication
- Order management
- Payment integration (Razorpay)
- Responsive design
- Dark mode support

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema changes (MySQL only)
- `npm run generate` - Generate Drizzle migrations (MySQL only)

### Environment Variables

Optional environment variables:

- `RAZORPAY_KEY_ID` - Razorpay payment gateway key
- `RAZORPAY_SECRET_KEY` - Razorpay secret key
- `MYSQL_*` - MySQL database credentials (see above)

## 📝 Notes

- The application automatically detects the Replit environment and configures accordingly
- Data persists in `data.json` when using JSON storage
- WebSocket warnings in development can be safely ignored

## 🚢 Deployment

This project is configured for Replit deployment. The deployment will:

1. Build the frontend with `npm run build`
2. Start the server with `npm run start`
3. Serve on the configured port

## 📄 License

MIT
