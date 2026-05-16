-- =============================================================================
-- Fix: Enable PostgREST relationship between products and profiles
-- Error observed: PGRST200 - "Could not find a relationship between 'products'
-- and 'user_id' in the schema cache"
--
-- Root cause: products.user_id has a FK to auth.users.id, but the app embeds
-- `profiles:user_id (...)`. PostgREST cannot infer that hop. Adding a direct
-- FK from products.user_id -> profiles.id makes the relationship explicit.
-- profiles.id already mirrors auth.users.id, so this is safe.
-- =============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'products_user_id_profiles_fkey'
      AND table_schema = 'public'
      AND table_name = 'products'
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_user_id_profiles_fkey
      FOREIGN KEY (user_id)
      REFERENCES public.profiles(id)
      ON DELETE CASCADE;
  END IF;
END $$;

-- Ask PostgREST to reload its schema cache so the new relationship is visible
NOTIFY pgrst, 'reload schema';


-- =============================================================================
-- Admin role support: add is_admin flag on profiles (admin-only features)
-- =============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS profiles_is_admin_idx
  ON public.profiles (is_admin)
  WHERE is_admin = true;

-- Allow users to read the admin flag on their own profile (for client gating).
-- Keep it read-only for end-users: only server-side/service-role can set it.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_select_own_admin_flag'
  ) THEN
    CREATE POLICY profiles_select_own_admin_flag
      ON public.profiles
      FOR SELECT
      USING (auth.uid() = id);
  END IF;
END $$;
