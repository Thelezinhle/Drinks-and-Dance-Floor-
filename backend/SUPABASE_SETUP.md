# Supabase Setup Guide - Phase 2

## 🚀 Quick Start

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign in or create an account
3. Click "New Project"
4. Fill in project details:
   - **Name**: `drinks-on-dance-floor`
   - **Database Password**: Create a strong password
   - **Region**: Select closest to your venue locations
5. Click "Create new project" and wait for initialization

### 2. Get Your Credentials

After project creation:

1. Go to **Settings → API** in the Supabase dashboard
2. Copy these values:
   - `SUPABASE_URL`: Project URL (under "Project URL")
   - `SUPABASE_ANON_KEY`: Public anon key
   - `SUPABASE_SERVICE_KEY`: Service role key (keep secret!)

### 3. Update Environment Variables

Copy `.env.example` to `.env` in the backend directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
```

### 4. Create Database Schema

#### Option A: Using Supabase SQL Editor (Recommended for now)

1. Open Supabase dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy the entire content from `backend/src/database/schema.sql`
5. Paste it into the SQL editor
6. Click **Run** to execute

#### Option B: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Create migration
supabase migration new initial_schema

# Copy schema.sql content to the new migration file
# Then apply it:
supabase migration up
```

### 5. Verify Setup

Check that all tables were created:

1. Go to **SQL Editor** in Supabase
2. Run this query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see all these tables:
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

### 6. Install Dependencies

```bash
cd backend
npm install
```

This will install `@supabase/supabase-js` which we added to package.json.

### 7. Test Connection

```bash
npm run dev
```

You should see the server start without database connection errors.

---

## 📋 Database Architecture

### Tables Overview

| Table | Purpose |
|-------|---------|
| `users` | All users (customers, vendors, bartenders, deliverers) |
| `venues` | Bars, clubs, concert venues, stadiums |
| `products` | Menu items available at venues |
| `orders` | Customer drink orders |
| `deliverers` | Delivery personnel assignments |
| `bartenders` | Bartender assignments |
| `identifications` | Identification methods used for orders |
| `location_history` | User location tracking |
| `transactions` | Payment records |
| `ratings` | User and service ratings |
| `analytics` | Venue analytics and metrics |

### Key Features

✅ **Geospatial Queries** - Uses PostGIS for location-based queries
✅ **Row Level Security** - Built-in privacy controls
✅ **Automatic Timestamps** - updated_at auto-updated with triggers
✅ **Matching Functions** - Pre-built SQL functions for deliverer matching
✅ **Index Optimization** - Indexes for common query patterns

---

## 🔑 Security Considerations

### Environment Variables

⚠️ **IMPORTANT**: Never commit `.env` file!

- `.env.example` - Safe to commit (has dummy values)
- `.env` - **NEVER commit** (contains real secrets)
- Add to `.gitignore`:

```
backend/.env
backend/.env.local
backend/.env.*.local
```

### API Keys

- **ANON_KEY**: Public key, safe to use in frontend apps
- **SERVICE_KEY**: Admin key, keep secret and use only in backend

### Row Level Security (RLS)

The schema includes basic RLS policies. You can extend them:

```sql
-- Example: Allow users to read their own data
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  USING (auth.uid()::text = id::text);
```

---

## 🧪 Test Data (Optional)

To add test data, go to **SQL Editor** and run:

```sql
-- Insert test user
INSERT INTO users (email, name, role, rating)
VALUES ('customer@example.com', 'Test Customer', 'customer', 5.0)
RETURNING *;

-- Insert test venue
INSERT INTO venues (name, address, city, latitude, longitude, capacity, venue_type, owner_id)
VALUES (
  'The Rooftop Bar',
  '123 Main St',
  'New York',
  40.7128,
  -74.0060,
  500,
  'bar',
  'your-owner-uuid-here'
)
RETURNING *;
```

---

## 📚 Useful Supabase Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostGIS Documentation](https://postgis.net/documentation/)
- [Supabase CLI](https://supabase.com/docs/guides/cli)

---

## ❓ Troubleshooting

### Connection Error
**Error**: "Missing Supabase configuration"
**Solution**: Verify `.env` file has `SUPABASE_URL` and `SUPABASE_ANON_KEY`

### Authentication Error
**Error**: "Invalid API key"
**Solution**: Check you're using the correct anon key from Supabase dashboard

### Schema Not Applied
**Error**: "Table does not exist"
**Solution**: Re-run the schema.sql script in the SQL Editor

### Rate Limiting
**Info**: Supabase free tier has request limits
**Solution**: For production, upgrade to paid plan

---

## 🎯 Next Steps

1. ✅ Complete Supabase setup (you're here!)
2. Create API endpoints for user management
3. Implement order creation and tracking
4. Build the matching algorithm
5. Add identification system
6. Implement location tracking

---

**Questions or issues?** Check the [DEVELOPMENT_ROADMAP.md](../../DEVELOPMENT_ROADMAP.md) for more details.
