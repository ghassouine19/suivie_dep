'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import type { Transaction, Category, Budget } from '@/types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface Props {
  monthlyTransactions: Transaction[]
  weeklyTransactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  currentMonth: string
}

export default function DashboardClient({ monthlyTransactions, weeklyTransactions, budgets, currentMonth }: Props) {
  const monthlyExpenses = useMemo(() =>
    monthlyTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [monthlyTransactions]
  )
  const monthlyIncome = useMemo(() =>
    monthlyTransactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
    [monthlyTransactions]
  )
  const weeklyExpenses = useMemo(() =>
    weeklyTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
    [weeklyTransactions]
  )

  // Top categories by spend
  const categorySpend = useMemo(() => {
    const map = new Map<string, { name: string; color: string; amount: number }>()
    monthlyTransactions
      .filter(t => t.type === 'expense' && t.categories)
      .forEach(t => {
        const cat = t.categories!
        const existing = map.get(cat.id) || { name: cat.name, color: cat.color, amount: 0 }
        existing.amount += Number(t.amount)
        map.set(cat.id, existing)
      })
    return Array.from(map.values()).sort((a, b) => b.amount - a.amount).slice(0, 6)
  }, [monthlyTransactions])

  // Daily spending for bar chart
  const dailyData = useMemo(() => {
    const map = new Map<string, number>()
    monthlyTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const day = t.date
        map.set(day, (map.get(day) || 0) + Number(t.amount))
      })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date: format(new Date(date + 'T00:00:00'), 'd MMM', { locale: fr }),
        Dépenses: amount,
      }))
  }, [monthlyTransactions])

  // Budget progress
  const overallBudget = budgets.find(b => !b.category_id)
  const budgetUsed = monthlyExpenses
  const budgetPct = overallBudget ? Math.min(100, (budgetUsed / Number(overallBudget.amount)) * 100) : null

  const [year, month] = currentMonth.split('-')
  const monthLabel = format(new Date(Number(year), Number(month) - 1, 1), 'MMMM yyyy', { locale: fr })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 capitalize">{monthLabel}</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Dépenses du mois</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{monthlyExpenses.toFixed(2)} MAD</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Revenus du mois</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{monthlyIncome.toFixed(2)} MAD</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Dépenses cette semaine</p>
          <p className="text-3xl font-bold text-orange-600 mt-1">{weeklyExpenses.toFixed(2)} MAD</p>
        </div>
      </div>

      {/* Budget Progress */}
      {overallBudget && budgetPct !== null && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <p className="font-semibold text-gray-700">Budget mensuel global</p>
            <p className="text-sm text-gray-500">{budgetUsed.toFixed(2)} / {Number(overallBudget.amount).toFixed(2)} MAD</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${budgetPct >= 90 ? 'bg-red-500' : budgetPct >= 70 ? 'bg-orange-500' : 'bg-emerald-500'}`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">{budgetPct.toFixed(0)}% utilisé</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Bar Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">Dépenses quotidiennes</h2>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${Number(v).toFixed(2)} MAD`, 'Dépenses']} />
                <Bar dataKey="Dépenses" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-16">Aucune dépense ce mois</p>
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
            <p className="text-gray-400 text-center py-16">Aucune dépense ce mois</p>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4">Transactions récentes</h2>
        {monthlyTransactions.length > 0 ? (
          <div className="space-y-2">
            {monthlyTransactions.slice(0, 5).map(t => (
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
          <p className="text-gray-400 text-center py-8">Aucune transaction ce mois</p>
        )}
      </div>
    </div>
  )
}
