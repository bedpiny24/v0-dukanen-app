/**
 * Supabase Migration: Add Product Reports Table
 * 
 * This migration creates the product_reports table for handling
 * user reports about inappropriate or problematic listings.
 * 
 * Run in Supabase SQL editor.
 */

-- Create product_reports table
CREATE TABLE IF NOT EXISTS public.product_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason VARCHAR(50) NOT NULL CHECK (reason IN (
    'inappropriate',
    'misleading',
    'duplicate',
    'spam',
    'fraud',
    'offensive',
    'other'
  )),
  details TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',
    'resolved',
    'dismissed'
  )),
  admin_notes TEXT,
  reported_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(product_id, reporter_id) -- Prevent duplicate reports from same user
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_product_reports_product_id 
  ON public.product_reports(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reports_reporter_id 
  ON public.product_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_product_reports_status 
  ON public.product_reports(status);
CREATE INDEX IF NOT EXISTS idx_product_reports_reason 
  ON public.product_reports(reason);
CREATE INDEX IF NOT EXISTS idx_product_reports_reported_at 
  ON public.product_reports(reported_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE public.product_reports ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own reports
CREATE POLICY "Users can view own reports"
  ON public.product_reports FOR SELECT
  USING (reporter_id = auth.uid());

-- Policy: Users can create reports
CREATE POLICY "Users can create reports"
  ON public.product_reports FOR INSERT
  WITH CHECK (reporter_id = auth.uid());

-- Policy: Admins can view all reports
CREATE POLICY "Admins can view all reports"
  ON public.product_reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );

-- Policy: Admins can update reports
CREATE POLICY "Admins can update reports"
  ON public.product_reports FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );

-- Create reports view for public statistics (no sensitive data)
CREATE OR REPLACE VIEW public.reports_summary AS
SELECT 
  reason,
  COUNT(*) as count,
  COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
  COUNT(*) FILTER (WHERE status = 'resolved') as resolved_count
FROM public.product_reports
WHERE reported_at > NOW() - INTERVAL '30 days'
GROUP BY reason;

-- Grant permissions
GRANT ALL ON public.product_reports TO authenticated;
GRANT SELECT ON public.product_reports TO anon;
GRANT ALL ON public.reports_summary TO authenticated;

-- Create trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION update_product_reports_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_product_reports_timestamp ON public.product_reports;
CREATE TRIGGER update_product_reports_timestamp
  BEFORE UPDATE ON public.product_reports
  FOR EACH ROW
  EXECUTE FUNCTION update_product_reports_timestamp();
