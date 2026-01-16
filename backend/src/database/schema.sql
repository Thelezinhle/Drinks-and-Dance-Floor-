-- Drinks on the Dance Floor - Database Schema
-- Phase 2: Core Tables and Functions
-- Created: January 15, 2026

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pgjwt";

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS venue_type CASCADE;
DROP TYPE IF EXISTS venue_tier CASCADE;
DROP TYPE IF EXISTS order_status CASCADE;
DROP TYPE IF EXISTS payment_status CASCADE;
DROP TYPE IF EXISTS payment_method CASCADE;
DROP TYPE IF EXISTS deliverer_status CASCADE;
DROP TYPE IF EXISTS vehicle_type CASCADE;
DROP TYPE IF EXISTS transaction_type CASCADE;
DROP TYPE IF EXISTS transaction_status CASCADE;
DROP TYPE IF EXISTS identification_method CASCADE;
DROP TYPE IF EXISTS rating_category CASCADE;

CREATE TYPE user_role AS ENUM ('customer', 'vendor', 'bartender', 'deliverer', 'admin');
CREATE TYPE venue_type AS ENUM ('bar', 'nightclub', 'concert_venue', 'stadium', 'theater', 'function_center', 'festival');
CREATE TYPE venue_tier AS ENUM ('basic', 'standard', 'premium');
CREATE TYPE order_status AS ENUM ('pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'failed');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE payment_method AS ENUM ('card', 'cash', 'wallet');
CREATE TYPE deliverer_status AS ENUM ('available', 'busy', 'on_break', 'offline');
CREATE TYPE vehicle_type AS ENUM ('on_foot', 'bicycle', 'scooter', 'motorcycle');
CREATE TYPE transaction_type AS ENUM ('payment', 'refund', 'commission', 'payout');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed');
CREATE TYPE identification_method AS ENUM ('visual_flash', 'visual_image', 'visual_flicker', 'audio_pattern', 'audio_custom', 'audio_ultrasonic', 'nfc', 'bluetooth', 'gps', 'face_recognition', 'clothing_description', 'distinctive_features');
CREATE TYPE rating_category AS ENUM ('deliverer', 'bartender', 'venue');

-- ============================================================================
-- USERS TABLE
-- ============================================================================

DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS analytics CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS location_history CASCADE;
DROP TABLE IF EXISTS identifications CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS bartenders CASCADE;
DROP TABLE IF EXISTS deliverers CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS venues CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'customer',
  avatar_url TEXT,
  bio TEXT,
  rating DECIMAL(3, 2) DEFAULT 0,
  total_orders INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);

-- ============================================================================
-- VENUES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  capacity INTEGER NOT NULL,
  venue_type venue_type NOT NULL,
  tier venue_tier NOT NULL DEFAULT 'standard',
  owner_id UUID NOT NULL REFERENCES users(id),
  phone VARCHAR(20),
  website TEXT,
  hours_open VARCHAR(10),
  hours_close VARCHAR(10),
  logo_url TEXT,
  cover_image_url TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_venues_owner_id ON venues(owner_id);
CREATE INDEX idx_venues_city ON venues(city);
CREATE INDEX idx_venues_active ON venues(active);
CREATE INDEX idx_venues_tier ON venues(tier);
CREATE INDEX idx_venues_location ON venues(latitude, longitude);

-- ============================================================================
-- PRODUCTS (MENU ITEMS) TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity_available INTEGER NOT NULL DEFAULT 0,
  quantity_total INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  alcohol_percentage DECIMAL(4, 2),
  allergens TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_venue_id ON products(venue_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_is_available ON products(is_available);

-- ============================================================================
-- DELIVERERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS deliverers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),
  venue_id UUID NOT NULL REFERENCES venues(id),
  status deliverer_status NOT NULL DEFAULT 'offline',
  current_location GEOGRAPHY(POINT, 4326),
  current_order_id UUID,
  total_deliveries INTEGER DEFAULT 0,
  earnings DECIMAL(15, 2) DEFAULT 0,
  vehicle_type vehicle_type NOT NULL DEFAULT 'on_foot',
  license_plate VARCHAR(20),
  document_verified BOOLEAN DEFAULT FALSE,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_deliverers_venue_id ON deliverers(venue_id);
CREATE INDEX idx_deliverers_status ON deliverers(status);
CREATE INDEX idx_deliverers_current_location ON deliverers USING GIST(current_location);

-- ============================================================================
-- BARTENDERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS bartenders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),
  venue_id UUID NOT NULL REFERENCES venues(id),
  station VARCHAR(100),
  specialty TEXT[],
  current_orders_count INTEGER DEFAULT 0,
  total_orders_prepared INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bartenders_venue_id ON bartenders(venue_id);

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES users(id),
  venue_id UUID NOT NULL REFERENCES venues(id),
  deliverer_id UUID REFERENCES deliverers(id),
  bartender_id UUID REFERENCES bartenders(id),
  items JSONB NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  status order_status NOT NULL DEFAULT 'pending',
  payment_method payment_method NOT NULL,
  payment_status payment_status NOT NULL DEFAULT 'pending',
  special_instructions TEXT,
  customer_location GEOGRAPHY(POINT, 4326) NOT NULL,
  delivery_location GEOGRAPHY(POINT, 4326),
  identification_method identification_method,
  identification_data JSONB,
  estimated_delivery_time INTEGER,
  actual_delivery_time INTEGER,
  rating INTEGER,
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_venue_id ON orders(venue_id);
CREATE INDEX idx_orders_deliverer_id ON orders(deliverer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_customer_location ON orders USING GIST(customer_location);

-- ============================================================================
-- IDENTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS identifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method identification_method NOT NULL,
  data JSONB NOT NULL,
  confirmed_by_customer BOOLEAN DEFAULT FALSE,
  confirmed_by_deliverer BOOLEAN DEFAULT FALSE,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_identifications_order_id ON identifications(order_id);
CREATE INDEX idx_identifications_method ON identifications(method);

-- ============================================================================
-- LOCATION HISTORY TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS location_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  venue_id UUID NOT NULL REFERENCES venues(id),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  accuracy DECIMAL(6, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_location_history_user_id ON location_history(user_id);
CREATE INDEX idx_location_history_venue_id ON location_history(venue_id);
CREATE INDEX idx_location_history_created_at ON location_history(created_at);

-- ============================================================================
-- TRANSACTIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id),
  user_id UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  type transaction_type NOT NULL,
  status transaction_status NOT NULL DEFAULT 'pending',
  stripe_transaction_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_order_id ON transactions(order_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);

-- ============================================================================
-- RATINGS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id),
  rater_id UUID NOT NULL REFERENCES users(id),
  ratee_id UUID NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  category rating_category NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ratings_order_id ON ratings(order_id);
CREATE INDEX idx_ratings_rater_id ON ratings(rater_id);
CREATE INDEX idx_ratings_ratee_id ON ratings(ratee_id);
CREATE INDEX idx_ratings_category ON ratings(category);

-- ============================================================================
-- ANALYTICS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venue_id UUID NOT NULL REFERENCES venues(id),
  date DATE NOT NULL,
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(15, 2) DEFAULT 0,
  average_delivery_time DECIMAL(8, 2),
  customer_satisfaction DECIMAL(3, 2),
  peak_hours TEXT[],
  popular_items TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(venue_id, date)
);

CREATE INDEX idx_analytics_venue_id ON analytics(venue_id);
CREATE INDEX idx_analytics_date ON analytics(date);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for all tables with updated_at
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER venues_updated_at BEFORE UPDATE ON venues
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER deliverers_updated_at BEFORE UPDATE ON deliverers
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER bartenders_updated_at BEFORE UPDATE ON bartenders
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER transactions_updated_at BEFORE UPDATE ON transactions
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Function to get nearby deliverers for order matching
CREATE OR REPLACE FUNCTION get_nearby_deliverers(
  p_venue_id UUID,
  p_latitude DECIMAL,
  p_longitude DECIMAL,
  p_distance_km DECIMAL DEFAULT 1
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  distance_km DECIMAL,
  status deliverer_status
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.user_id,
    CAST(ST_Distance(
      d.current_location::geography,
      ST_Point(p_longitude, p_latitude)::geography
    ) / 1000 AS DECIMAL) as distance_km,
    d.status
  FROM deliverers d
  WHERE d.venue_id = p_venue_id
    AND d.status = 'available'
    AND d.current_location IS NOT NULL
    AND ST_DWithin(
      d.current_location::geography,
      ST_Point(p_longitude, p_latitude)::geography,
      p_distance_km * 1000
    )
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate order matching score
CREATE OR REPLACE FUNCTION calculate_matching_score(
  p_deliverer_id UUID,
  p_customer_latitude DECIMAL,
  p_customer_longitude DECIMAL
)
RETURNS DECIMAL AS $$
DECLARE
  v_distance DECIMAL;
  v_rating DECIMAL;
  v_availability_bonus DECIMAL := 0;
  v_score DECIMAL;
BEGIN
  -- Get deliverer info
  SELECT u.rating INTO v_rating
  FROM users u
  JOIN deliverers d ON u.id = d.user_id
  WHERE d.id = p_deliverer_id;

  -- Calculate distance
  SELECT CAST(ST_Distance(
    d.current_location::geography,
    ST_Point(p_customer_longitude, p_customer_latitude)::geography
  ) / 1000 AS DECIMAL)
  INTO v_distance
  FROM deliverers d
  WHERE d.id = p_deliverer_id;

  -- Add bonus for high rating
  IF v_rating >= 4.5 THEN
    v_availability_bonus := 20;
  ELSIF v_rating >= 4.0 THEN
    v_availability_bonus := 10;
  END IF;

  -- Calculate score (higher is better)
  v_score := (100 - (v_distance * 10)) + (COALESCE(v_rating, 0) * 10) + v_availability_bonus;
  
  RETURN GREATEST(v_score, 0);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bartenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE identifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid()::text = id::text);

-- Venues are publicly readable
CREATE POLICY "Venues are publicly readable"
  ON venues FOR SELECT
  USING (active = TRUE);

-- Products are publicly readable for active venues
CREATE POLICY "Products are publicly readable"
  ON products FOR SELECT
  USING (is_available = TRUE);

-- Customers can view their own orders
CREATE POLICY "Customers can view their own orders"
  ON orders FOR SELECT
  USING (auth.uid()::text = customer_id::text);

-- Deliverers can view assigned orders
CREATE POLICY "Deliverers can view assigned orders"
  ON orders FOR SELECT
  USING (auth.uid()::text = (
    SELECT user_id::text FROM deliverers WHERE id = deliverer_id
  ));

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Compound indexes for common queries
CREATE INDEX idx_orders_status_venue ON orders(status, venue_id);
CREATE INDEX idx_orders_deliverer_status ON orders(deliverer_id, status);
CREATE INDEX idx_deliverers_venue_status ON deliverers(venue_id, status);
CREATE INDEX idx_products_venue_available ON products(venue_id, is_available);

-- ============================================================================
-- INITIAL DATA (Optional - for testing)
-- ============================================================================

-- You can add initial venue data, product categories, etc. here
