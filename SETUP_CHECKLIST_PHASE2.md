# ✅ PHASE 2 SUPABASE SETUP - ACTION CHECKLIST

**Created**: January 15, 2026  
**For**: Setting up Supabase and getting the first server running

---

## 📋 Pre-Setup Checklist (Before You Start)

- [ ] Have a browser open
- [ ] Have terminal/PowerShell open
- [ ] Working internet connection
- [ ] About 15-20 minutes available

---

## 🎯 Setup Steps (In Order)

### Step 1: Read Quick Start ⏱️ 3 minutes
- [ ] Open `backend/QUICK_START.md`
- [ ] Read through all 5 sections
- [ ] Understand the overview

### Step 2: Create Supabase Project ⏱️ 5 minutes
- [ ] Go to https://supabase.com in browser
- [ ] Sign in (or create account)
- [ ] Click "New Project"
- [ ] Enter project name: `drinks-on-dance-floor`
- [ ] Create a strong database password
- [ ] Choose region closest to your location
- [ ] Click "Create new project"
- [ ] ⏳ Wait for database initialization (2-3 minutes)
- [ ] ✅ When ready, see the project dashboard

### Step 3: Copy Credentials ⏱️ 2 minutes
- [ ] In Supabase dashboard, go to Settings → API
- [ ] Find "Project URL" - copy it
- [ ] Find "anon public" key - copy it
- [ ] Find "service_role" key - copy it
- [ ] Paste these somewhere safe temporarily (notepad)

### Step 4: Create .env File ⏱️ 2 minutes

In PowerShell or terminal:
```powershell
cd c:\Users\dell\Drinks-and-Dance-Floor-APP\backend
```

- [ ] Run: `copy .env.example .env`
- [ ] Open `.env` file in VS Code
- [ ] Find these lines and update them:
```env
SUPABASE_URL=<paste-project-url-here>
SUPABASE_ANON_KEY=<paste-anon-key-here>
SUPABASE_SERVICE_KEY=<paste-service-key-here>
```
- [ ] Save the file (Ctrl+S)

### Step 5: Apply Database Schema ⏱️ 5 minutes

In Supabase dashboard:
- [ ] Go to SQL Editor (left sidebar)
- [ ] Click "+ New Query"
- [ ] Open: `backend/src/database/schema.sql` in VS Code
- [ ] Select all content (Ctrl+A)
- [ ] Copy all content (Ctrl+C)
- [ ] In Supabase SQL Editor, paste (Ctrl+V)
- [ ] Click "Run" button
- [ ] ⏳ Wait for execution (should be quick)
- [ ] ✅ Should see "Success" message

### Step 6: Verify Database Created ⏱️ 1 minute

In Supabase SQL Editor, run this query:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

- [ ] You should see 11 tables listed:
  - users
  - venues
  - products
  - orders
  - deliverers
  - bartenders
  - identifications
  - location_history
  - transactions
  - ratings
  - analytics

### Step 7: Install Dependencies ⏱️ 3 minutes

In PowerShell/terminal:
```powershell
cd c:\Users\dell\Drinks-and-Dance-Floor-APP\backend
npm install
```

- [ ] Wait for installation to complete
- [ ] Should see "added X packages"

### Step 8: Start Server ⏱️ 1 minute

In PowerShell/terminal:
```powershell
npm run dev
```

- [ ] Look for output showing:
  ```
  🍸 Drinks on the Dance Floor - Backend Server Started
  
  Environment: development
  Port: 3000
  ```
- [ ] Server should be running without errors

### Step 9: Test Database Connection ⏱️ 2 minutes

Open new PowerShell/terminal:
```powershell
# Test health check
curl http://localhost:3000/health

# Test database connection
curl http://localhost:3000/health/db
```

- [ ] For `/health`: Should see `{"status":"ok",...}`
- [ ] For `/health/db`: Should see `{"status":"connected",...}`

### Step 10: Verify Setup Complete ✅

- [ ] .env file created and filled
- [ ] Database schema applied to Supabase
- [ ] npm install completed
- [ ] npm run dev is running
- [ ] /health endpoint responds
- [ ] /health/db shows "connected"

---

## 🎉 You're All Set!

When all checkboxes above are completed:

✅ **Supabase Infrastructure is Ready**  
✅ **Backend Server is Running**  
✅ **Database is Connected**  

---

## 🚀 What To Do Next

Once setup is complete:

### Option 1: Continue Development (Recommended)
- Proceed to Phase 2 API development
- Start building user authentication endpoints
- Read: `DEVELOPMENT_ROADMAP.md` Phase 2 section

### Option 2: Review Architecture
- Read: `ARCHITECTURE.md` for system design
- Review: `src/types/database.ts` for data types
- Study: `src/services/database.ts` for available functions

### Option 3: Just Relax
- You're done with setup! 
- Everything is configured and ready
- Database is empty and waiting for data

---

## 🆘 Troubleshooting

### Problem: npm install fails
**Solution:**
```powershell
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

### Problem: Cannot find .env.example
**Solution:**
```powershell
# Check you're in right directory
cd backend
ls -la

# You should see .env.example file
```

### Problem: Database schema fails to run
**Solution:**
- Check all text was copied correctly
- Make sure no text was cut off
- Try running it in smaller chunks
- Check Supabase SQL Editor for error message

### Problem: /health/db returns error
**Solution:**
- Check .env file has correct credentials
- Verify schema was applied successfully
- Make sure tables exist in Supabase
- Check SUPABASE_URL matches your project

### Problem: Port 3000 already in use
**Solution:**
```powershell
# Kill process on port 3000
netstat -ano | findstr :3000

# Then kill it (replace PID with number found above)
taskkill /PID <PID> /F

# Try npm run dev again
```

---

## 📞 Need Help?

**Check these files in order:**

1. **Quick issues**: `backend/QUICK_START.md` 
2. **Setup questions**: `backend/SUPABASE_SETUP.md`
3. **Architecture questions**: `ARCHITECTURE.md`
4. **Code questions**: `src/services/database.ts`
5. **Timeline questions**: `DEVELOPMENT_ROADMAP.md`

---

## ✨ Success Indicators

✅ Server runs without errors  
✅ `/health` endpoint responds  
✅ `/health/db` shows "connected"  
✅ All 11 tables exist in Supabase  
✅ `.env` file is configured  
✅ npm dependencies installed  

**If all above are true: YOU'RE READY TO CODE! 🚀**

---

## 📊 Setup Summary

| Task | Time | Status |
|------|------|--------|
| Read guide | 3 min | ⏳ |
| Create project | 5 min | ⏳ |
| Copy credentials | 2 min | ⏳ |
| Create .env | 2 min | ⏳ |
| Apply schema | 5 min | ⏳ |
| Verify tables | 1 min | ⏳ |
| npm install | 3 min | ⏳ |
| Start server | 1 min | ⏳ |
| Test endpoints | 2 min | ⏳ |
| **TOTAL** | **~24 min** | **⏳ START NOW** |

---

**Phase 2 Supabase Setup Checklist - Version 1.0**  
**Last Updated**: January 15, 2026  
**Status**: Ready for user action
