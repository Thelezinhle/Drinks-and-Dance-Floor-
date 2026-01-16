# 🚀 Quick Start - Full Stack Setup

This guide gets you running **Backend + Mobile** in 15 minutes.

---

## Prerequisites
- ✅ Node.js 18+ installed
- ✅ VS Code installed
- ✅ Supabase account (free at [supabase.com](https://supabase.com))
- ✅ Firebase project (free at [firebase.google.com](https://firebase.google.com))
- ✅ Expo app on phone (optional, or use Android/iOS emulator)

---

## Step 1: Supabase Setup (3 minutes)

### 1.1 Create Supabase Project
1. Go to [app.supabase.com](https://app.supabase.com)
2. Click **New Project**
3. Enter project name: `drinks-on-dance-floor`
4. Set password (save it!)
5. Select region closest to you
6. Click **Create new project** ⏳ (wait 2-3 minutes)

### 1.2 Copy Credentials
1. Once ready, click **Settings** (gear icon)
2. Click **API**
3. Copy and save these 3 values:
   ```
   SUPABASE_URL = https://xxxxx.supabase.co
   SUPABASE_ANON_KEY = eyJhbGc...
   SUPABASE_SERVICE_KEY = eyJhbGc... (keep secure!)
   ```

### 1.3 Initialize Database
1. In Supabase, click **SQL Editor** (left sidebar)
2. Click **+ New Query**
3. Open file: `backend/src/database/schema.sql`
4. Copy ALL content (Ctrl+A, Ctrl+C)
5. Paste in SQL Editor (Ctrl+V)
6. Click **Run** button
7. Wait for success message ✅

---

## Step 2: Firebase Setup (3 minutes)

### 2.1 Create Firebase Project
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Create a project**
3. Enter name: `drinks-on-dance-floor`
4. Accept default settings
5. Click **Create project** ⏳

### 2.2 Get Credentials
1. Click **Project Settings** (gear icon)
2. Copy **Project ID** and save it:
   ```
   FIREBASE_PROJECT_ID = your-project-id
   ```
3. Click **Service Accounts** tab
4. Click **Generate New Private Key**
5. Copy the entire JSON and save it:
   ```
   FIREBASE_SERVICE_ACCOUNT_KEY = {entire JSON}
   ```

### 2.3 Enable Authentication
1. Click **Build** → **Authentication** (left sidebar)
2. Click **Get Started**
3. Under "Sign-in method", click **Email/Password**
4. Enable toggle, click **Save**

---

## Step 3: Backend Setup (3 minutes)

### 3.1 Configure Environment
```powershell
# Open PowerShell in workspace root
cd backend

# Copy template
copy .env.example .env

# Edit .env file
code .env
```

Fill in your values:
```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_KEY=eyJhbGc...
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
SOCKET_IO_CORS_ORIGIN=http://localhost:3000,http://localhost:19000,exp://YOUR-IP:19000
```

### 3.2 Verify Configuration
```powershell
cd backend
./check-env.ps1
```

Should show ✅ for all variables.

### 3.3 Install & Start Backend
```powershell
npm install
npm run dev
```

You should see:
```
╔════════════════════════════════════════════════════════════╗
║  🍸 Drinks on the Dance Floor - Backend Server Started      ║
╚════════════════════════════════════════════════════════════╝

  Environment: development
  Port: 3000
```

**Leave this terminal running!** ✅

---

## Step 4: Mobile Setup (3 minutes)

### 4.1 Configure Environment
Open **new PowerShell window**:
```powershell
cd mobile
code .env
```

Create `.env` file:
```env
FIREBASE_API_KEY=AIzaSyDxyz...
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_APP_ID=1:123456789:android:abc123...
BACKEND_URL=http://localhost:3000
EXPO_MODE=development
```

**How to get Firebase credentials:**
1. Go to Firebase Console
2. Click your project
3. Go to **Project Settings**
4. Under "Your apps", select your app
5. Copy all values

### 4.2 Install & Start Mobile
```powershell
npm install
npm run dev
```

You should see:
```
Expo dev server is running at:
  ▸ http://localhost:19000

Scan the QR code above with Expo Go to open your app
```

---

## Step 5: Test the App (3 minutes)

### 5.1 Connect Mobile
**Option 1: Physical Device**
1. Download **Expo Go** app
2. Scan QR code from terminal
3. Wait for app to load

**Option 2: Android Emulator**
```powershell
npm run dev:android
```

**Option 3: iOS Simulator**
```powershell
npm run dev:ios
```

### 5.2 Test Backend Health
```powershell
# New PowerShell window
curl http://localhost:3000/health
curl http://localhost:3000/health/db
```

Both should return `"status":"ok"` ✅

### 5.3 Create Test Account & Order
In the Expo app:

1. **Register**
   - Email: `test@example.com`
   - Password: `Test123!`
   - Name: `Test User`

2. **Create Order**
   - Venue ID: `venue-1`
   - Items: `3`
   - Click "Create Order"

3. **View Orders**
   - Should see order appear instantly
   - Real-time updates via Socket.io ✅

---

## Architecture Overview

```
┌─────────────────┐
│   Mobile App    │
│  (Expo/React)   │
└────────┬────────┘
         │
         │ Firebase JWT
         │ Socket.io
         │
         ▼
┌─────────────────────────┐       ┌─────────────────┐
│   Backend Server        │◄─────►│  Supabase DB    │
│  (Express + Socket.io)  │       │  (PostgreSQL)   │
│                         │       └─────────────────┘
│ ✓ Firebase JWT verify   │
│ ✓ Service Role bypasses │
│ ✓ Real-time bridge      │
└─────────────────────────┘
```

---

## Key Features Already Implemented

### ✅ Backend (`backend/`)
- **Express.js** HTTP server on port 3000
- **Firebase JWT** authentication middleware
- **Supabase Service Role** for secure DB operations
- **Socket.io** real-time WebSocket bridge
- API endpoints:
  - `POST /api/auth/register` - Register user
  - `GET /api/auth/me` - Get current user
  - `POST /api/orders` - Create order
  - `GET /api/orders` - List user orders
  - `GET /api/orders/:id` - Get order details
  - `PATCH /api/orders/:id/status` - Update status

### ✅ Mobile (`mobile/`)
- **Firebase Authentication** (email/password)
- **Socket.io Client** with auto-reconnect
- **API Service** with JWT token injection
- Screens:
  - **OrdersListScreen** - View all orders, real-time updates
  - **CreateOrderScreen** - Create new orders

### ✅ Real-time Features
- Orders update instantly via Socket.io
- Server broadcasts all order changes
- Location tracking ready
- Delivery status updates ready

---

## Running Full Stack (One Command)

### Use VS Code Debug (Recommended)
```
1. Press F5 or Ctrl+Shift+D
2. Select "🚀 Full Stack (Backend + Mobile)"
3. Click ▶️
```

Both start together! ✅

### Or Use PowerShell
```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2 (new window)
cd mobile
npm run dev
```

---

## Troubleshooting

### Backend won't start
```powershell
cd backend
./check-env.ps1  # Verify all variables
npm install      # Reinstall deps
npm run dev      # Try again
```

### Mobile can't connect
```
1. Check BACKEND_URL is correct
2. Check backend is running: curl http://localhost:3000/health
3. Check Firebase project ID matches
4. Check device/emulator network can reach backend
```

### Supabase schema not created
```
1. Check SQL ran without errors
2. Verify database in Supabase → Table Editor
3. Should see 11 tables (users, venues, orders, etc.)
```

### "Cannot find module 'firebase-admin'"
```powershell
cd backend
npm install
npm run dev
```

---

## Next Steps

1. **User Management**
   - Complete user registration flow
   - Profile updates
   - Phone verification

2. **Order System**
   - Order history
   - Order filters
   - Status tracking

3. **Delivery**
   - Deliverer matching
   - Real-time GPS tracking
   - Ratings & reviews

4. **Payment**
   - Stripe integration
   - Payment processing
   - Commission handling

---

## File Structure Reference

```
Drinks-and-Dance-Floor-APP/
├── backend/                    # Express.js server
│   ├── src/
│   │   ├── index.ts           # Main server
│   │   ├── middleware/
│   │   │   └── firebase-auth.ts    # JWT verification
│   │   ├── services/
│   │   │   ├── database.ts         # Supabase client
│   │   │   ├── supabase-admin.ts   # Server operations
│   │   │   └── socket-bridge.ts    # Real-time events
│   │   ├── types/
│   │   │   └── database.ts         # TypeScript interfaces
│   │   └── database/
│   │       └── schema.sql          # Database schema
│   ├── .env.example            # Environment template
│   ├── dev.ps1                 # Start script
│   └── check-env.ps1           # Verify environment
│
├── mobile/                     # React Native app
│   ├── src/
│   │   ├── screens/
│   │   │   ├── OrdersListScreen.tsx    # View orders
│   │   │   └── CreateOrderScreen.tsx   # Create order
│   │   ├── services/
│   │   │   ├── firebase-service.tsx    # Auth context
│   │   │   ├── socket-service.tsx      # Socket context
│   │   │   └── api-service.tsx         # API client
│   │   └── ...
│   └── .env                    # Environment variables
│
├── .vscode/
│   ├── launch.json             # Debug configurations
│   ├── tasks.json              # Build tasks
│   └── extensions.json         # Recommended extensions
│
├── ENVIRONMENT_VARIABLES.md    # All env vars explained
└── README.md                   # Project overview
```

---

## Success Criteria ✅

By end of this guide, you should have:

- ✅ Supabase project running with 11 tables
- ✅ Firebase authentication configured
- ✅ Backend server running on port 3000
- ✅ Mobile app connected to backend
- ✅ Can create orders in mobile app
- ✅ Real-time updates working
- ✅ Socket.io bridge functional

**Congratulations!** 🎉 Your full stack is now running!

---

**Need Help?**
- Backend issues: Check `backend/check-env.ps1`
- Mobile issues: Check `mobile/.env`
- Database issues: Check Supabase → SQL Editor logs
- Real-time issues: Check WebSocket in DevTools Network tab
