# How to Start Wissen Seat Booking System

## Prerequisites
1. Make sure MongoDB is running
2. Node.js is installed

## Step-by-Step Startup

### Option 1: Using Two Terminals (Recommended)

#### Terminal 1 - Backend Server
```bash
cd backend
npm install
node server.js
```

You should see:
```
╔════════════════════════════════════════════════╗
║   Wissen Seat Booking System - Server         ║
║   © 2026 Wissen Technology                     ║
╠════════════════════════════════════════════════╣
║   Server running on port 3000                  ║
║   Environment: development                     ║
╚════════════════════════════════════════════════╝
MongoDB Connected: ...
```

#### Terminal 2 - Frontend Server
```bash
cd frontend
node server.js
```

You should see:
```
╔════════════════════════════════════════════════╗
║   Wissen Seat Booking - Frontend Server       ║
╠════════════════════════════════════════════════╣
║   Server running at:                           ║
║   http://localhost:8000                        ║
╚════════════════════════════════════════════════╝
```

### Then Open Browser
Navigate to: **http://localhost:8000/login.html**

---

## Test Login Credentials

Use any of these:

**Alice (Group A)**
- Email: `alice@wissen.com`
- Password: `password123`
- Group: `A`

**Bob (Group B)**
- Email: `bob@wissen.com`
- Password: `password123`
- Group: `B`

---

## Troubleshooting

### MongoDB Not Connected?
Start MongoDB:
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl start mongod
```

### Port Already in Use?
- Backend (3000): Change PORT in `backend/.env`
- Frontend (8000): Change PORT in `frontend/server.js`

### Still Can't Login?
1. Check browser console (F12) for errors
2. Check backend terminal for logs
3. Make sure both servers are running
4. Clear browser cookies and try again

### Session Issues?
The system now has improved session handling:
- Sessions are saved explicitly
- CORS is configured for localhost
- Cookies work with sameSite: 'lax'
- Debug logs show session activity

---

## What Was Fixed?

1. **CORS Configuration**: Added proper origins including localhost:8000
2. **Session Settings**: Changed `secure: false` and added `sameSite: 'lax'`
3. **Session Saving**: Explicitly save session after login
4. **Debug Logging**: Added console logs to track session flow
5. **Frontend Server**: Created dedicated server.js to serve frontend properly

The previous issue was that opening HTML files directly (file://) doesn't work with cookies. Now we serve the frontend from http://localhost:8000 which properly handles sessions.
