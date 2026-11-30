'use client'

import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts'
import type { Transaction, Category, Budget, SavingsGoal } from '@/types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import Link from 'next/link'

interface Props {
  monthlyTransactions: Transaction[]
  weeklyTransactions: Transaction[]
  yearlyTransactions: Transaction[]
  allTransactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  goals: SavingsGoal[]
  currentMonth: string
}

type SortField = 'date' | 'amount' | 'type' | 'category'
type SortDir = 'asc' | 'desc'
type PeriodTab = 'month' | 'year' | 'all'

export default function DashboardClient({
  monthlyTransactions,
  weeklyTransactions,
  yearlyTransactions,
  allTransactions,
  budgets,
  goals,
  currentMonth,
}: Props) {
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [activeTab, setActiveTab] = useState<PeriodTab>('month')

  // Select transactions based on active tab
  const activeTransactions = useMemo(() => {
    if (activeTab === 'month') return monthlyTransactions
    if (activeTab === 'year') return yearlyTransactions
    return allTransactions
  }, [activeTab, monthlyTransactions, yearlyTransactions, allTransactions])

  const monthlyExpenses = useMemo(() =>
    monthlyTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [monthlyTransactions]
  )
  const weeklyExpenses = useMemo(() =>
    weeklyTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [weeklyTransactions]
  )

  const activeExpenses = useMemo(() =>
    activeTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [activeTransactions]
  )
  const activeIncome = useMemo(() =>
    activeTransactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
    [activeTransactions]
  )

  // Top categories by spend for active period
  const categorySpend = useMemo(() => {
    const map = new Map<string, { name: string; color: string; amount: number }>()
    activeTransactions
      .filter(t => t.type === 'expense' && t.categories)
      .forEach(t => {
        const cat = t.categories!
        const existing = map.get(cat.id) || { name: cat.name, color: cat.color, amount: 0 }
        existing.amount += Number(t.amount)
        map.set(cat.id, existing)
      })
    return Array.from(map.values()).sort((a, b) => b.amount - a.amount).slice(0, 6)
  }, [activeTransactions])

  // Daily spending for bar chart (month view) or monthly for year/all views
  const chartData = useMemo(() => {
    if (activeTab === 'month') {
      const map = new Map<string, number>()
      activeTransactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
          map.set(t.date, (map.get(t.date) || 0) + Number(t.amount))
        })
      return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, amount]) => ({
          label: format(new Date(date + 'T00:00:00'), 'd MMM', { locale: fr }),
          Dépenses: amount,
        }))
    } else {
      // Group by month
      const map = new Map<string, { expenses: number; income: number }>()
      activeTransactions.forEach(t => {
        const monthKey = t.date.substring(0, 7)
        const existing = map.get(monthKey) || { expenses: 0, income: 0 }
        if (t.type === 'expense') existing.expenses += Number(t.amount)
        else existing.income += Number(t.amount)
        map.set(monthKey, existing)
      })
      return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([monthKey, data]) => {
          const [y, m] = monthKey.split('-')
          return {
            label: format(new Date(Number(y), Number(m) - 1, 1), 'MMM yy', { locale: fr }),
            Dépenses: data.expenses,
            Revenus: data.income,
          }
        })
    }
  }, [activeTab, activeTransactions])

  // Sorted transactions for the detail table
  const sortedTransactions = useMemo(() => {
    return [...activeTransactions].sort((a, b) => {
      let cmp = 0
      if (sortField === 'date') cmp = a.date.localeCompare(b.date)
      else if (sortField === 'amount') cmp = Number(a.amount) - Number(b.amount)
      else if (sortField === 'type') cmp = a.type.localeCompare(b.type)
      else if (sortField === 'category') cmp = (a.categories?.name || '').localeCompare(b.categories?.name || '')
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [activeTransactions, sortField, sortDir])

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>
    return <span className="text-emerald-600 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  // Budget progress (monthly only)
  const overallBudget = budgets.find(b => !b.category_id)
  const categoryBudgets = budgets.filter(b => b.category_id)
  const budgetUsed = monthlyExpenses
  const budgetPct = overallBudget ? Math.min(100, (budgetUsed / Number(overallBudget.amount)) * 100) : null

  // Monthly income (needed for savings rate)
  const monthlyIncome = useMemo(() =>
    monthlyTransactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
    [monthlyTransactions]
  )

  // Category budget spend map
  const categorySpendMap = useMemo(() => {
    const map = new Map<string, number>()
    monthlyTransactions.filter(t => t.type === 'expense' && t.category_id).forEach(t => {
      map.set(t.category_id!, (map.get(t.category_id!) || 0) + Number(t.amount))
    })
    return map
  }, [monthlyTransactions])

  // Budget alerts: categories at ≥80%
  const budgetAlerts = useMemo(() => categoryBudgets
    .map(b => {
      const spent = categorySpendMap.get(b.category_id!) || 0
      const pct = (spent / Number(b.amount)) * 100
      return { budget: b, spent, pct }
    })
    .filter(({ pct }) => pct >= 80)
    .sort((a, b) => b.pct - a.pct),
    [categoryBudgets, categorySpendMap]
  )

  // Savings rate this month
  const savingsRate = monthlyIncome > 0 ? Math.max(0, ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : null

  // Spending forecast (daily avg × days in month)
  const today = new Date()
  const dayOfMonth = today.getDate()
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const dailyAvg = dayOfMonth > 0 ? monthlyExpenses / dayOfMonth : 0
  const forecast = dailyAvg * daysInMonth

  const [year, month] = currentMonth.split('-')
  const monthLabel = format(new Date(Number(year), Number(month) - 1, 1), 'MMMM yyyy', { locale: fr })

  const tabLabel = activeTab === 'month' ? `— ${monthLabel}` : activeTab === 'year' ? `— ${year}` : '— Tout'

  const tabs: { id: PeriodTab; label: string; icon: string }[] = [
    { id: 'month', label: 'Ce mois', icon: '📅' },
    { id: 'year', label: 'Cette année', icon: '📆' },
    { id: 'all', label: 'Tout', icon: '🗂️' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 capitalize">{monthLabel}</h1>
        <Link
          href="/transactions"
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium text-sm"
        >
          + Ajouter
        </Link>
      </div>

      {/* Period Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            {activeTab === 'month' ? 'Dépenses du mois' : activeTab === 'year' ? 'Dépenses cette année' : 'Total dépenses'}
          </p>
          <p className="text-3xl font-bold text-red-600 mt-1">{activeExpenses.toFixed(2)} MAD</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">
            {activeTab === 'month' ? 'Revenus du mois' : activeTab === 'year' ? 'Revenus cette année' : 'Total revenus'}
          </p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{activeIncome.toFixed(2)} MAD</p>
        </div>
        <div className={`rounded-xl p-6 shadow-sm border ${activeIncome - activeExpenses >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-sm text-gray-500">
            {activeTab === 'month' ? 'Solde du mois' : activeTab === 'year' ? 'Solde cette année' : 'Solde total'}
          </p>
          <p className={`text-3xl font-bold mt-1 ${activeIncome - activeExpenses >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            {activeIncome - activeExpenses >= 0 ? '+' : ''}{(activeIncome - activeExpenses).toFixed(2)} MAD
          </p>
          {activeTab === 'month' && (
            <p className="text-xs text-gray-400 mt-1">Dépenses cette semaine: {weeklyExpenses.toFixed(2)} MAD</p>
          )}
        </div>
      </div>

      {/* ── Month-only insights ────────────────────────────── */}
      {activeTab === 'month' && (
        <>
          {/* Quick stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Moy. / jour</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{dailyAvg.toFixed(0)} MAD</p>
            </div>
            <div className={`rounded-xl p-4 shadow-sm border ${
              forecast > (overallBudget ? Number(overallBudget.amount) : Infinity)
                ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'
            }`}>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Prévision mois</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{forecast.toFixed(0)} MAD</p>
            </div>
            <div className={`rounded-xl p-4 shadow-sm border ${savingsRate !== null && savingsRate >= 20 ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-100'}`}>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Taux d&apos;épargne</p>
              <p className={`text-xl font-bold mt-1 ${savingsRate !== null && savingsRate >= 20 ? 'text-emerald-700' : 'text-gray-900'}`}>
                {savingsRate !== null ? `${savingsRate.toFixed(0)}%` : '—'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Transactions</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{monthlyTransactions.length}</p>
            </div>
          </div>

          {/* Overall budget progress */}
          {overallBudget && budgetPct !== null && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold text-gray-700">Budget mensuel global</p>
                <p className="text-sm text-gray-500">{budgetUsed.toFixed(2)} / {Number(overallBudget.amount).toFixed(2)} MAD</p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${budgetPct >= 100 ? 'bg-red-500' : budgetPct >= 80 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(100, budgetPct)}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">{budgetPct.toFixed(0)}% utilisé</p>
            </div>
          )}

          {/* Budget alerts */}
          {budgetAlerts.length > 0 && (
            <div className="space-y-2">
              {budgetAlerts.map(({ budget, spent, pct }) => (
                <div
                  key={budget.id}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 border ${pct >= 100 ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'}`}
                >
                  <span className="text-xl flex-shrink-0">{budget.categories?.icon || '🏷️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${pct >= 100 ? 'text-red-700' : 'text-orange-700'}`}>
                      {pct >= 100 ? '🚨 Budget dépassé' : '⚠️ Budget presque atteint'} — {budget.categories?.name}
                    </p>
                    <p className="text-xs text-gray-500">{spent.toFixed(2)} / {Number(budget.amount).toFixed(2)} MAD ({pct.toFixed(0)}%)</p>
                  </div>
                  <Link href="/budgets" className="text-xs font-semibold text-gray-600 hover:underline flex-shrink-0">Voir →</Link>
                </div>
              ))}
            </div>
          )}

          {/* Savings Goals widget */}
          {goals.length > 0 && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800">🏆 Objectifs d&apos;épargne</h2>
                <Link href="/goals" className="text-xs text-emerald-600 font-semibold hover:underline">Voir tout →</Link>
              </div>
              <div className="space-y-3">
                {goals.slice(0, 3).map(g => {
                  const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100)
                  return (
                    <div key={g.id} className="flex items-center gap-3">
                      <span className="text-xl flex-shrink-0">{g.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-gray-700 truncate">{g.name}</span>
                          <span className="text-gray-500 flex-shrink-0 ml-2">{pct.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: g.color }} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">
            {activeTab === 'month' ? 'Dépenses quotidiennes' : 'Évolution mensuelle'}
          </h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              {activeTab === 'month' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [`${Number(v).toFixed(2)} MAD`, 'Dépenses']} />
                  <Bar dataKey="Dépenses" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v, name) => [`${Number(v).toFixed(2)} MAD`, name as string]} />
                  <Line type="monotone" dataKey="Dépenses" stroke="#ef4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Revenus" stroke="#059669" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Legend />
                </LineChart>
              )}
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-16">Aucune dépense pour cette période</p>
          )}
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">Top catégories</h2>
          {categorySpend.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categorySpend}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {categorySpend.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${Number(v).toFixed(2)} MAD`]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-16">Aucune dépense pour cette période</p>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4">Transactions récentes</h2>
        {activeTransactions.length > 0 ? (
          <div className="space-y-2">
            {activeTransactions.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{t.categories?.icon || '📦'}</span>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{t.categories?.name || 'Sans catégorie'}</p>
                    <p className="text-xs text-gray-400">{t.note || t.date}</p>
                  </div>
                </div>
                <span className={`font-bold ${t.type === 'expense' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {t.type === 'expense' ? '-' : '+'}{Number(t.amount).toFixed(2)} MAD
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8">Aucune transaction pour cette période</p>
        )}
      </div>

      {/* Excel-like Detailed Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-800">📊 Détail des transactions {tabLabel}</h2>
          <span className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">{activeTransactions.length} transaction{activeTransactions.length !== 1 ? 's' : ''}</span>
        </div>

        {activeTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left border-b border-gray-200">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-10">#</th>
                  <th
                    className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
                    onClick={() => handleSort('date')}
                  >
                    Date <SortIcon field="date" />
                  </th>
                  <th
                    className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
                    onClick={() => handleSort('category')}
                  >
                    Catégorie <SortIcon field="category" />
                  </th>
                  <th
                    className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none whitespace-nowrap"
                    onClick={() => handleSort('type')}
                  >
                    Type <SortIcon field="type" />
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Bénéficiaire</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Note</th>
                  <th
                    className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none text-right whitespace-nowrap"
                    onClick={() => handleSort('amount')}
                  >
                    Montant <SortIcon field="amount" />
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sortedTransactions.map((t, i) => (
                  <tr
                    key={t.id}
                    className={`hover:bg-emerald-50/40 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                  >
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{i + 1}</td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                      {format(new Date(t.date + 'T00:00:00'), 'dd MMM yyyy', { locale: fr })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-base shrink-0"
                          style={{ backgroundColor: (t.categories?.color || '#9ca3af') + '22' }}
                        >
                          {t.categories?.icon || '📦'}
                        </span>
                        <span
                          className="font-medium text-xs px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: (t.categories?.color || '#9ca3af') + '22',
                            color: t.categories?.color || '#6b7280',
                          }}
                        >
                          {t.categories?.name || 'Sans catégorie'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          t.type === 'expense'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {t.type === 'expense' ? '↓ Dépense' : '↑ Revenu'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[140px] truncate">{t.payee || <span className="text-gray-300">—</span>}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">{t.note || <span className="text-gray-300">—</span>}</td>
                    <td className={`px-4 py-3 text-right font-bold tabular-nums whitespace-nowrap ${t.type === 'expense' ? 'text-red-600' : 'text-emerald-600'}`}>
                      {t.type === 'expense' ? '−' : '+'}{Number(t.amount).toFixed(2)} MAD
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200 font-semibold">
                  <td colSpan={6} className="px-4 py-3 text-gray-700 text-sm">
                    Total — {activeTransactions.length} transaction{activeTransactions.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <span className="text-red-600 tabular-nums">−{activeExpenses.toFixed(2)}</span>
                    <span className="text-gray-400 mx-1">/</span>
                    <span className="text-emerald-600 tabular-nums">+{activeIncome.toFixed(2)}</span>
                    <span className="text-gray-500 text-xs ml-1">MAD</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-3xl mb-2">📋</p>
            <p className="text-sm">Aucune transaction pour cette période</p>
          </div>
        )}
      </div>
    </div>
  )
}
