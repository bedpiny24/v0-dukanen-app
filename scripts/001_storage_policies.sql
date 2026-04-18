-- ============================================================================
-- SUPABASE STORAGE POLICIES - Product Images & User Avatars
-- ============================================================================
-- Run this in Supabase SQL Editor to configure storage bucket policies
-- Without these policies, file uploads will be blocked
-- ============================================================================

-- ============================================================================
-- PRODUCT-IMAGES BUCKET POLICIES
-- ============================================================================

-- Allow authenticated users to upload to product-images
CREATE POLICY "Allow authenticated users to upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images' 
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to view their own product images
CREATE POLICY "Allow users to view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Allow users to delete their own product images
CREATE POLICY "Allow users to delete own product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================================
-- USER-AVATARS BUCKET POLICIES
-- ============================================================================

-- Allow authenticated users to upload their own avatar
CREATE POLICY "Allow authenticated users to upload avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-avatars' 
    AND auth.role() = 'authenticated'
  );

-- Allow public read access to avatars
CREATE POLICY "Allow public read access to avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'user-avatars');

-- Allow users to update their own avatars
CREATE POLICY "Allow users to update own avatars"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'user-avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to delete their own avatars
CREATE POLICY "Allow users to delete own avatars"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'user-avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
