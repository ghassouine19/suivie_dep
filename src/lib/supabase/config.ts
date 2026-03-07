const PLACEHOLDER_URL = 'your_supabase_project_url'
const PLACEHOLDER_KEY = 'your_supabase_anon_key'

/**
 * Returns true only when both Supabase env vars are present and look like real values.
 * Used to show a helpful warning in the UI when the app is run without a .env.local.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return (
    Boolean(url) &&
    Boolean(key) &&
    url !== PLACEHOLDER_URL &&
    key !== PLACEHOLDER_KEY &&
    url?.startsWith('https://') === true &&
    url?.includes('.supabase.co') === true
  )
}
