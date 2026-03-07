'use client'

import { isSupabaseConfigured } from '@/lib/supabase/config'

/**
 * Displays a banner when Supabase env vars are not configured.
 * Only visible in development so it never leaks into production bundles.
 */
export function SupabaseConfigWarning() {
  if (process.env.NODE_ENV !== 'development') return null
  if (isSupabaseConfigured()) return null

  return (
    <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 mb-4 text-sm text-amber-800">
      <p className="font-semibold">⚠️ Configuration Supabase manquante</p>
      <p className="mt-1">
        Les variables d&apos;environnement Supabase ne sont pas configurées.
        Créez un fichier{' '}
        <code className="bg-amber-100 px-1 rounded">.env.local</code> à la
        racine du projet avec :
      </p>
      <pre className="mt-2 bg-amber-100 rounded p-2 text-xs overflow-x-auto whitespace-pre-wrap">
        {`NEXT_PUBLIC_SUPABASE_URL=https://<votre-ref>.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...`}
      </pre>
      <p className="mt-2">
        Consultez le <strong>README</strong> pour les instructions détaillées
        (section <em>Installation locale</em>).
      </p>
    </div>
  )
}
