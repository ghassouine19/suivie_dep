import { createClient } from '@/lib/supabase/server'
import DashboardClient from './DashboardClient'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const now = new Date()
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd')
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const weekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const yearStart = format(startOfYear(now), 'yyyy-MM-dd')
  const yearEnd = format(endOfYear(now), 'yyyy-MM-dd')
  const currentMonth = format(now, 'yyyy-MM')

  const [
    { data: monthlyTransactions },
    { data: weeklyTransactions },
    { data: yearlyTransactions },
    { data: allTransactions },
    { data: categories },
    { data: budgets },
  ] = await Promise.all([
    supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', user!.id)
      .gte('date', monthStart)
      .lte('date', monthEnd)
      .order('date', { ascending: false }),
    supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', user!.id)
      .gte('date', weekStart)
      .lte('date', weekEnd),
    supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', user!.id)
      .gte('date', yearStart)
      .lte('date', yearEnd)
      .order('date', { ascending: false }),
    supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', user!.id)
      .order('date', { ascending: false }),
    supabase.from('categories').select('*').eq('user_id', user!.id),
    supabase.from('budgets').select('*, categories(*)').eq('user_id', user!.id).eq('month', currentMonth),
  ])

  return (
    <DashboardClient
      monthlyTransactions={monthlyTransactions || []}
      weeklyTransactions={weeklyTransactions || []}
      yearlyTransactions={yearlyTransactions || []}
      allTransactions={allTransactions || []}
      categories={categories || []}
      budgets={budgets || []}
      currentMonth={currentMonth}
    />
  )
}
