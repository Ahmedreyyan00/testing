# Capped Coder - Next.js Portfolio Application

A professional portfolio application built with Next.js, featuring authentication, video tracking, and admin dashboard.

## Features

- 🏠 **Portfolio Homepage** - Showcase your work and expertise
- 🔐 **Authentication** - User registration and login system
- 📹 **Video Tracking** - Track watched videos with rewards
- 📊 **Watch History** - View detailed watch history and earnings
- 👑 **Admin Dashboard** - Manage services and view analytics
- 📱 **Responsive Design** - Works on all devices

## Getting Started

### Prerequisites

- Node.js 18+ and npm/pnpm

### Installation

1. Install dependencies:
```bash
npm install
# or
pnpm install
```

2. Create a `.env.local` file in the root directory:
```env
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

3. Run the development server:
```bash
npm run dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
new/
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication routes
│   │   ├── admin/         # Admin routes
│   │   └── watch-history/  # Watch history API
│   ├── auth/              # Authentication page
│   ├── admin/             # Admin dashboard
│   ├── page.tsx           # Main portfolio page
│   ├── layout.tsx          # Root layout
│   └── globals.css        # Global styles
├── public/                # Static assets
└── package.json
```

## API Routes

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Watch History
- `GET /api/watch-history` - Get user's watch history
- `POST /api/watch-history` - Add to watch history

### Admin
- `GET /api/admin/stats` - Get analytics stats
- `GET /api/admin/services` - Get service settings
- `POST /api/admin/services` - Update service settings

## Pages

- `/` - Main portfolio page
- `/auth` - Authentication page (login/signup)
- `/admin` - Admin dashboard (admin access required)

## Notes

- Currently uses in-memory storage for users and data. For production, integrate with a database (MongoDB, PostgreSQL, etc.)
- JWT tokens are stored in HTTP-only cookies for security
- Admin access is granted to users with email `admin@cappedcoder.com` on registration
- Video tracking uses YouTube IFrame API

## Technologies Used

- Next.js 16
- React 19
- TypeScript
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- YouTube IFrame API

## Development

To build for production:
```bash
npm run build
npm start
```

## License

Built with ❤ by Engr. Muhammad Shahbaz
