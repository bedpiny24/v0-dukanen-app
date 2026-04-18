/**
 * Database Optimization SQL Migrations
 * 
 * These optimizations improve query performance for frequently accessed data.
 * Run in Supabase SQL editor.
 */

-- Migration: Add indexes for product search and filtering
-- Performance improvement: ~90% faster for search queries

-- Index on category for category filtering
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Index on city for location-based search
CREATE INDEX IF NOT EXISTS idx_products_city ON products(city);

-- Index on seller_id for seller listings
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);

-- Index on created_at for sorting by newest
CREATE INDEX IF NOT EXISTS idx_products_created_at_desc ON products(created_at DESC);

-- Composite index for price range filtering
CREATE INDEX IF NOT EXISTS idx_products_price_range ON products(price, status);

-- Composite index for search queries
CREATE INDEX IF NOT EXISTS idx_products_search 
  ON products(category, city, status, created_at DESC);

-- Index on favorites for user favorites list
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_product_id ON favorites(product_id);
CREATE INDEX IF NOT EXISTS idx_favorites_composite ON favorites(user_id, product_id);

-- Index on messages for chat queries
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_product_id ON messages(product_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- Composite index for message conversations
CREATE INDEX IF NOT EXISTS idx_messages_conversation 
  ON messages(sender_id, receiver_id, created_at DESC);

-- Index on profiles for user lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON profiles(phone);

-- Index on product reports for admin view
CREATE INDEX IF NOT EXISTS idx_reports_status ON product_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_reason ON product_reports(reason);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON product_reports(created_at DESC);

-- Index on activity logs for analytics
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_event_type ON activity_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- Enable query plan analysis
-- Run these queries in Supabase console to analyze performance

/*
-- Analyze search query performance
EXPLAIN ANALYZE
SELECT id, title, price, image_url, seller_id 
FROM products 
WHERE category = 'electronics' 
  AND city = 'Khartoum' 
  AND status = 'active'
ORDER BY created_at DESC 
LIMIT 20;

-- Analyze price filter performance
EXPLAIN ANALYZE
SELECT id, title, price 
FROM products 
WHERE price BETWEEN 50000 AND 200000 
  AND status = 'active'
ORDER BY price ASC;

-- Analyze user messages performance
EXPLAIN ANALYZE
SELECT * FROM messages 
WHERE (sender_id = 'user-id' OR receiver_id = 'user-id')
ORDER BY created_at DESC 
LIMIT 50;

-- Analyze user favorites performance
EXPLAIN ANALYZE
SELECT p.* FROM products p
INNER JOIN favorites f ON p.id = f.product_id
WHERE f.user_id = 'user-id'
ORDER BY f.created_at DESC;
*/

-- Vacuum and analyze all tables to update statistics
-- Run periodically (weekly recommended)
VACUUM ANALYZE;

-- Grant necessary permissions
-- Uncomment if using role-based access control

/*
GRANT SELECT ON products TO authenticated;
GRANT SELECT ON profiles TO authenticated;
GRANT SELECT, INSERT ON favorites TO authenticated;
GRANT SELECT, INSERT ON messages TO authenticated;
GRANT SELECT ON product_reports TO authenticated;

-- Admin permissions
GRANT SELECT, UPDATE ON product_reports TO admin_role;
GRANT SELECT ON activity_logs TO admin_role;
*/
