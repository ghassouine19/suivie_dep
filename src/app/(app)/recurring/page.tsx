import { createClient } from '@/lib/supabase/server'
import RecurringClient from './RecurringClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Transactions récurrentes — Budget Maroc',
}

export default async function RecurringPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: recurring }, { data: categories }] = await Promise.all([
    supabase
      .from('recurring_transactions')
      .select('*, categories(*)')
      .eq('user_id', user!.id)
      .order('next_date', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .eq('user_id', user!.id)
      .order('name'),
  ])

  return (
    <RecurringClient
      recurring={recurring || []}
      categories={categories || []}
      userId={user!.id}
    />
  )
}
