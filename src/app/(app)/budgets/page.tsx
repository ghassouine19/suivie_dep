import { createClient } from '@/lib/supabase/server'
import BudgetsClient from './BudgetsClient'
import { format, startOfMonth, endOfMonth } from 'date-fns'

export default async function BudgetsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const now = new Date()
  const currentMonth = format(now, 'yyyy-MM')
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd')

  const [{ data: categories }, { data: budgets }, { data: transactions }, { data: incomeConfigRows }] = await Promise.all([
    supabase.from('categories').select('*').eq('user_id', user!.id).order('name'),
    supabase.from('budgets').select('*, categories(*)').eq('user_id', user!.id).eq('month', currentMonth),
    supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user!.id)
      .eq('type', 'expense')
      .gte('date', monthStart)
      .lte('date', monthEnd),
    supabase
      .from('income_config')
      .select('*')
      .eq('user_id', user!.id)
      .eq('month', currentMonth)
      .limit(1),
  ])

  return (
    <BudgetsClient
      categories={categories || []}
      budgets={budgets || []}
      transactions={transactions || []}
      userId={user!.id}
      currentMonth={currentMonth}
      incomeConfig={incomeConfigRows?.[0] ?? null}
    />
  )
}
