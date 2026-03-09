import { createClient } from '@/lib/supabase/server'
import DashboardClient from './DashboardClient'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear, addWeeks, addMonths, addYears } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const now = new Date()
  const today = format(now, 'yyyy-MM-dd')
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd')
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const weekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const yearStart = format(startOfYear(now), 'yyyy-MM-dd')
  const yearEnd = format(endOfYear(now), 'yyyy-MM-dd')
  const currentMonth = format(now, 'yyyy-MM')

  // Auto-apply due recurring transactions (silent – best effort)
  const { data: dueRecurring } = await supabase
    .from('recurring_transactions')
    .select('*')
    .eq('user_id', user!.id)
    .eq('is_active', true)
    .lte('next_date', today)

  // Auto-apply due recurring transactions (parallel, atomic per rule)
  if (dueRecurring && dueRecurring.length > 0) {
    await Promise.all(dueRecurring.map(async (r) => {
      const { error: insertErr } = await supabase.from('transactions').insert({
        user_id: user!.id,
        amount: r.amount,
        type: r.type,
        category_id: r.category_id,
        date: r.next_date,
        note: r.title,
        payee: null,
      })
      // Only advance next_date if the insert succeeded, preventing duplicate creation on retry
      if (!insertErr) {
        const nextDate = new Date(r.next_date + 'T00:00:00')
        let advanced: Date
        if (r.frequency === 'weekly') advanced = addWeeks(nextDate, 1)
        else if (r.frequency === 'yearly') advanced = addYears(nextDate, 1)
        else advanced = addMonths(nextDate, 1)
        await supabase
          .from('recurring_transactions')
          .update({ next_date: format(advanced, 'yyyy-MM-dd') })
          .eq('id', r.id)
      }
    }))
  }

  const [
    { data: monthlyTransactions },
    { data: weeklyTransactions },
    { data: yearlyTransactions },
    { data: allTransactions },
    { data: categories },
    { data: budgets },
    { data: goals },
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
    supabase.from('savings_goals').select('*').eq('user_id', user!.id).order('created_at'),
  ])

  return (
    <DashboardClient
      monthlyTransactions={monthlyTransactions || []}
      weeklyTransactions={weeklyTransactions || []}
      yearlyTransactions={yearlyTransactions || []}
      allTransactions={allTransactions || []}
      categories={categories || []}
      budgets={budgets || []}
      goals={goals || []}
      currentMonth={currentMonth}
    />
  )
}
