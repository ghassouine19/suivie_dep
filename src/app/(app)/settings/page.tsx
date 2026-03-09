import { createClient } from '@/lib/supabase/server'
import SettingsClient from './SettingsClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Paramètres — Budget Maroc',
}

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return <SettingsClient email={user!.email ?? ''} userId={user!.id} />
}
