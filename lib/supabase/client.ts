import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Return a mock client if credentials are missing
  if (!supabaseUrl || !supabaseAnonKey) {
    return createBrowserClient(
      'https://mock.supabase.co',
      'mock-anon-key'
    )
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
