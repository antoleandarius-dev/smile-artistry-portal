# Smile Artistry Patient Portal

A secure React + TypeScript patient website for the Smile Artistry healthcare platform with JWT-based authentication and protected routing.

## Project Structure

```
smile-artistry-portal/
├── src/
│   ├── api/                  # API integration layer
│   │   ├── client.ts        # Axios instance with JWT interceptor
│   │   └── auth.ts          # Authentication API calls
│   ├── auth/                # Authentication logic
│   │   └── AuthContext.tsx  # Auth provider and useAuth hook
│   ├── pages/               # Page components
│   │   ├── LoginPage.tsx    # Login form component
│   │   └── HomePage.tsx     # Protected home page
│   ├── routes/              # Routing components
│   │   └── ProtectedRoute.tsx # Route guard for authenticated pages
│   ├── styles/              # Global and page styles
│   │   └── pages.css        # Mobile-first responsive styles
│   ├── App.tsx              # Main app component with router
│   ├── main.tsx             # React entry point
│   └── index.css            # Base styles
├── .env.local               # Environment variables
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies and scripts
```

## Features

✅ **JWT Authentication** - Secure token-based auth with localStorage persistence  
✅ **Protected Routes** - Automatic redirection of unauthenticated users to login  
✅ **Mobile-First Design** - Responsive layout optimized for all screen sizes  
✅ **Error Handling** - User-friendly error messages on login failures  
✅ **Loading States** - Loading indicators during auth transitions  
✅ **Minimal UI** - Clean, accessible design focused on functionality  

## Authentication Flow

### 1. **Initial State (Unauthenticated)**
- User lands on the application
- `AuthContext` checks `localStorage` for `access_token`
- If no token exists, user is redirected to `/login`

### 2. **Login Process**
- User enters email and password on LoginPage
- Form submission calls `/api/v1/auth/login`
- Backend returns `access_token` and user info
- Token and user data are stored in `localStorage`
- `AuthContext` state updates, user is redirected to `/`

### 3. **Protected Routes**
- `ProtectedRoute` component wraps protected pages
- Checks `isAuthenticated` state from `AuthContext`
- If authenticated: renders the page
- If not authenticated: redirects to `/login`

### 4. **API Requests**
- `axios` interceptor automatically adds `Authorization: Bearer {token}` to all requests
- All API calls go through the configured API client

### 5. **Logout**
- User clicks "Sign Out" button on home page
- `logout()` clears `localStorage` and context state
- User is redirected to `/login`

## Setup & Installation

### Prerequisites
- Node.js 16+ (npm or pnpm)
- Backend API running at `http://localhost:8000/api/v1`

### Installation

```bash
cd smile-artistry-portal
npm install
```

### Environment Configuration

Edit `.env.local` to configure the API endpoint:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

### Development Server

```bash
npm run dev
```

Server runs on `http://localhost:5174` (or next available port)

### Production Build

```bash
npm run build
```

Output goes to the `dist/` folder.

## Dependencies

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **React Router** - Client-side routing
- **Axios** - HTTP client

## API Requirements

The backend must expose the following endpoints:

### `POST /auth/login`
**Request:**
```json
{
  "email": "patient@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "patient@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

### `GET /auth/me` (Optional, for future use)
Returns the current authenticated user's information.

## Security Notes

⚠️ **Current Implementation**: Tokens are stored in `localStorage` for simplicity.

For production:
- Implement HTTP-only cookies instead of localStorage
- Add CSRF protection
- Implement token refresh mechanism
- Add rate limiting on login endpoint
- Validate and sanitize all user inputs

## Mobile-First Design

The styling uses a mobile-first approach with responsive breakpoints:

- **Mobile**: Base styles (all screens)
- **Tablet**: Optimizations at 640px and above
- **Desktop**: Enhanced layouts at 1024px and above

## Future Enhancements

These features are intentionally not included but can be added:

- Appointments list and booking
- Medical records viewer
- Telemedicine consultations
- Prescription management
- Profile editing
- Password reset
- Two-factor authentication

## Troubleshooting

### Login fails with "404 Not Found"
- Check that backend API is running
- Verify `VITE_API_URL` in `.env.local`
- Check backend logs for errors

### Session not persisting
- Check browser's localStorage is enabled
- Verify token format from backend (should be a JWT)
- Check network tab for failed requests

### Port already in use
- Vite will automatically use the next available port
- To use a specific port: `npm run dev -- --port 3000`

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run type-check` | Run TypeScript type checker |

---

**Last Updated**: January 3, 2026
