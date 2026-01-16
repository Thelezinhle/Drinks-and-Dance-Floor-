# 🚀 PHASE 2 QUICK START - Supabase Setup Guide

## ⚡ 5-Minute Setup

### 1. Create Supabase Project (2 min)
```bash
# Go to https://supabase.com
# Click "New Project"
# Fill in project name: "drinks-on-dance-floor"
# Choose region closest to you
# Click Create and wait...
```

### 2. Get Your Credentials (1 min)
In Supabase Dashboard:
- Settings → API
- Copy: `SUPABASE_URL` (Project URL)
- Copy: `SUPABASE_ANON_KEY` (public anon key)
- Copy: `SUPABASE_SERVICE_KEY` (service role key)

### 3. Update Environment (1 min)
```bash
cd backend

# Create .env from template
cp .env.example .env

# Edit .env and add your credentials:
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_ANON_KEY=your-anon-key-here
# SUPABASE_SERVICE_KEY=your-service-key-here
```

### 4. Initialize Database (1 min)
In Supabase SQL Editor:
1. Copy all content from: `backend/src/database/schema.sql`
2. Paste into SQL Editor
3. Click Run
4. ✅ All 11 tables created!

### 5. Install & Test
```bash
# Install dependencies
npm install

# Start server
npm run dev

# Test database connection
# Open: http://localhost:3000/health/db
# Should see: "Database connection successful"
```

---

## 📁 Files You Need to Know

| File | Purpose | Action |
|------|---------|--------|
| `backend/.env` | Your secrets | Create from .env.example |
| `backend/SUPABASE_SETUP.md` | Detailed guide | Read for troubleshooting |
| `backend/src/database/schema.sql` | Database definition | Run in SQL Editor |
| `backend/src/services/database.ts` | Database operations | Use in your code |
| `backend/src/types/database.ts` | TypeScript types | Import in components |

---

## 🎯 What's Created

✅ **11 Database Tables**
- users, venues, products, orders, deliverers, bartenders
- identifications, location_history, transactions, ratings, analytics

✅ **Supabase Client Integration**
- Ready to use in backend code
- Database service module with helpers
- TypeScript types for everything

✅ **API Server**
- Express.js with WebSocket support
- Health check endpoints
- Ready for route development

---

## 🧪 Quick Test

After setup, verify everything works:

```bash
# Terminal 1: Start server
cd backend
npm run dev

# Terminal 2: Test endpoints
curl http://localhost:3000/health
curl http://localhost:3000/health/db

# Should see:
# {"status":"ok",...}
# {"status":"connected","message":"Database connection successful",...}
```

---

## 🔑 Environment Variables Needed

```env
# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-public-key
SUPABASE_SERVICE_KEY=your-secret-key

# Recommended for Phase 2
PORT=3000
NODE_ENV=development
JWT_SECRET=your-jwt-secret-key

# For later phases
STRIPE_SECRET_KEY=sk_test_...
FIREBASE_PROJECT_ID=your-firebase-project
```

---

## 📊 Database Tables at a Glance

```
users              → All users (customers, deliverers, bartenders, vendors)
venues             → Bars, clubs, stadiums, event spaces
products           → Menu items available at venues
orders             → Customer drink orders (core transactions)
deliverers         → Delivery personnel tracking
bartenders         → Bartender assignments
identifications    → Methods to find customers (visual, audio, proximity)
location_history   → GPS and indoor positioning data
transactions       → Payment and commission records
ratings            → User ratings and reviews
analytics          → Daily venue metrics and insights
```

---

## ✨ Database Features

✅ **Geospatial** - Find nearby deliverers using PostGIS  
✅ **Real-time Ready** - Supabase realtime subscriptions supported  
✅ **Secure** - Row Level Security (RLS) policies included  
✅ **Indexed** - Performance optimized for common queries  
✅ **Functions** - Built-in SQL functions for matching algorithm  

---

## 🐛 Troubleshooting

**Error: "Missing Supabase configuration"**
→ Check `.env` file has SUPABASE_URL and SUPABASE_ANON_KEY

**Error: "Table does not exist"**
→ Make sure you ran schema.sql in Supabase SQL Editor

**Error: "Invalid API key"**
→ Double-check your keys match what's in Supabase dashboard

**Connection timeout**
→ Verify SUPABASE_URL is correct format: `https://xxxxx.supabase.co`

---

## 🎓 Learn More

- Full setup guide: `backend/SUPABASE_SETUP.md`
- Architecture: `/ARCHITECTURE.md`
- Project roadmap: `/DEVELOPMENT_ROADMAP.md`
- Database types: `backend/src/types/database.ts`

---

## 🚀 What's Next

After Supabase is working:

1. **User Authentication API** - Sign up, login, profiles
2. **Venue Management** - Create and manage venues
3. **Product/Menu API** - Add and update drinks
4. **Order System** - Create and track orders
5. **Matching Algorithm** - Assign deliverers intelligently
6. **Location Tracking** - Real-time position updates
7. **Identification System** - Multiple ways to find customers

---

**Status**: ✅ Supabase Infrastructure Ready  
**Next Phase**: Building API Endpoints  
**Timeline**: Week 1-2 of Phase 2
