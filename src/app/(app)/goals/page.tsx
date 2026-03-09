import { createClient } from '@/lib/supabase/server'
import GoalsClient from './GoalsClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Objectifs d\'épargne — Budget Maroc',
}

export default async function GoalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: goals } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: true })

  return <GoalsClient goals={goals || []} userId={user!.id} />
}
