-- ============================================================================
-- SAMPLE TEST DATA FOR DUKANEN MARKETPLACE
-- ============================================================================
-- Add 15 diverse products to test the marketplace
-- Run this after 000_complete_schema.sql
-- ============================================================================

-- Get a test user ID (replace with actual user from auth.users)
-- This assumes you have at least one authenticated user
-- If not, sign up first via the app

INSERT INTO public.products (
  id, user_id, title, title_ar, description, description_ar, 
  price, category, condition, city, neighborhood, 
  image_url, is_active, views, created_at
) VALUES

-- Electronics
('550e8400-e29b-41d4-a716-446655440001', (SELECT id FROM auth.users LIMIT 1), 
 'iPhone 13 Pro', 'آيفون 13 برو', 
 'Excellent condition iPhone 13 Pro 256GB. Original accessories included.', 
 'حالة ممتازة، 256GB، الملحقات الأصلية مرفقة',
 850000, 'electronics', 'used', 'juba', 'jebel',
 'https://via.placeholder.com/300?text=iPhone+13', true, 45, now() - interval '2 days'),

('550e8400-e29b-41d4-a716-446655440002', (SELECT id FROM auth.users LIMIT 1),
 'Samsung Galaxy S22', 'سامسونج جالاكسي',
 'Brand new Samsung Galaxy S22. Still in sealed box.',
 'جديد تماماً، علبة مختومة',
 950000, 'electronics', 'new', 'juba', 'munuki',
 'https://via.placeholder.com/300?text=Samsung+S22', true, 120, now() - interval '1 day'),

('550e8400-e29b-41d4-a716-446655440003', (SELECT id FROM auth.users LIMIT 1),
 'MacBook Pro 14"', 'ماك بوك برو',
 'M2 Pro MacBook, 16GB RAM, 512GB SSD. Excellent for work.',
 'M2 Pro، 16GB RAM، جيد للعمل',
 3500000, 'electronics', 'used', 'juba', 'konyokonyo',
 'https://via.placeholder.com/300?text=MacBook+Pro', true, 89, now() - interval '5 days'),

-- Food
('550e8400-e29b-41d4-a716-446655440004', (SELECT id FROM auth.users LIMIT 1),
 'Fresh Mangoes (Box of 20)', 'المانجو الطازة',
 'Locally grown mangoes. Sweet and juicy. Limited supply.',
 'مانجو محلية، حلوة وطازة',
 15000, 'food', 'new', 'juba', 'jebel',
 'https://via.placeholder.com/300?text=Mangoes', true, 34, now()),

('550e8400-e29b-41d4-a716-446655440005', (SELECT id FROM auth.users LIMIT 1),
 'Goat Cheese (1kg)', 'جبن الماعز',
 'Homemade fresh goat cheese. Artisanal quality.',
 'جبن منزلي الصنع، جودة حرفية',
 45000, 'food', 'new', 'malakal', 'custom',
 'https://via.placeholder.com/300?text=Cheese', true, 12, now() - interval '3 hours'),

-- Fashion
('550e8400-e29b-41d4-a716-446655440006', (SELECT id FROM auth.users LIMIT 1),
 'Formal Business Suit (Size 40)', 'بدلة رسمية',
 'Navy blue Italian wool suit. Like new condition.',
 'بدلة صوف إيطالية، حالة ممتازة',
 180000, 'fashion', 'used', 'juba', 'munuki',
 'https://via.placeholder.com/300?text=Business+Suit', true, 28, now() - interval '1 week'),

('550e8400-e29b-41d4-a716-446655440007', (SELECT id FROM auth.users LIMIT 1),
 'Women\'s Designer Handbag', 'حقيبة يد نسائية',
 'Authentic leather handbag. Perfect for work or casual.',
 'حقيبة جلدية أصلية، مناسبة للعمل',
 120000, 'fashion', 'used', 'juba', 'gudele',
 'https://via.placeholder.com/300?text=Handbag', true, 56, now() - interval '4 days'),

-- Agriculture
('550e8400-e29b-41d4-a716-446655440008', (SELECT id FROM auth.users LIMIT 1),
 'Tractor Parts Bundle', 'قطع الجرار',
 'Used tractor parts. Perfect for repairs and restoration.',
 'قطع جرار مستخدمة',
 250000, 'agriculture', 'used', 'wau', 'custom',
 'https://via.placeholder.com/300?text=Tractor+Parts', true, 41, now() - interval '6 days'),

('550e8400-e29b-41d4-a716-446655440009', (SELECT id FROM auth.users LIMIT 1),
 'Fertilizer (50kg Bag)', 'سماد',
 'High-quality fertilizer for vegetable gardens.',
 'سماد عالي الجودة',
 35000, 'agriculture', 'new', 'bentiu', 'custom',
 'https://via.placeholder.com/300?text=Fertilizer', true, 19, now() - interval '2 days'),

-- Services
('550e8400-e29b-41d4-a716-446655440010', (SELECT id FROM auth.users LIMIT 1),
 'Website Development Service', 'خدمة تطوير الويب',
 'Professional web development. Custom design & deployment included.',
 'تطوير ويب احترافي',
 500000, 'services', 'new', 'juba', 'jebel',
 'https://via.placeholder.com/300?text=Web+Dev', true, 67, now() - interval '3 days'),

('550e8400-e29b-41d4-a716-446655440011', (SELECT id FROM auth.users LIMIT 1),
 'House Cleaning Service', 'خدمة تنظيف المنازل',
 'Professional house cleaning. Experienced team. Eco-friendly products.',
 'تنظيف احترافي، فريق متخصص',
 75000, 'services', 'new', 'juba', 'munuki',
 'https://via.placeholder.com/300?text=Cleaning', true, 23, now()),

('550e8400-e29b-41d4-a716-446655440012', (SELECT id FROM auth.users LIMIT 1),
 'USB-C Laptop Charger', 'شاحن اللاب توب',
 '65W USB-C charger. Compatible with MacBook and most laptops.',
 'شاحن USB-C قوي',
 65000, 'electronics', 'new', 'juba', 'konyokonyo',
 'https://via.placeholder.com/300?text=Charger', true, 91, now() - interval '8 hours'),

('550e8400-e29b-41d4-a716-446655440013', (SELECT id FROM auth.users LIMIT 1),
 'Vintage Coffee Table', 'طاولة قهوة عتيقة',
 'Beautiful wooden vintage coffee table. Great condition.',
 'طاولة قهوة خشبية جميلة',
 95000, 'fashion', 'used', 'juba', 'gudele',
 'https://via.placeholder.com/300?text=Coffee+Table', true, 38, now() - interval '9 days'),

('550e8400-e29b-41d4-a716-446655440014', (SELECT id FROM auth.users LIMIT 1),
 'Watermelon (10 pieces)', 'البطيخ',
 'Seasonal watermelon. Very fresh. Delivered daily.',
 'بطيخ طازة جداً',
 25000, 'food', 'new', 'malakal', 'custom',
 'https://via.placeholder.com/300?text=Watermelon', true, 52, now() - interval '5 hours'),

('550e8400-e29b-41d4-a716-446655440015', (SELECT id FROM auth.users LIMIT 1),
 'Gaming Monitor 27"', 'شاشة جيمنج',
 '144Hz 1440p gaming monitor. IPS panel. Perfect for gaming.',
 'شاشة 144Hz للألعاب',
 420000, 'electronics', 'used', 'juba', 'thongpiny',
 'https://via.placeholder.com/300?text=Monitor', true, 73, now() - interval '4 days');

-- Mark all as active and update view counts
UPDATE public.products SET is_active = true WHERE id IN (
  '550e8400-e29b-41d4-a716-446655440001',
  '550e8400-e29b-41d4-a716-446655440002',
  '550e8400-e29b-41d4-a716-446655440003',
  '550e8400-e29b-41d4-a716-446655440004',
  '550e8400-e29b-41d4-a716-446655440005',
  '550e8400-e29b-41d4-a716-446655440006',
  '550e8400-e29b-41d4-a716-446655440007',
  '550e8400-e29b-41d4-a716-446655440008',
  '550e8400-e29b-41d4-a716-446655440009',
  '550e8400-e29b-41d4-a716-446655440010',
  '550e8400-e29b-41d4-a716-446655440011',
  '550e8400-e29b-41d4-a716-446655440012',
  '550e8400-e29b-41d4-a716-446655440013',
  '550e8400-e29b-41d4-a716-446655440014',
  '550e8400-e29b-41d4-a716-446655440015'
);
