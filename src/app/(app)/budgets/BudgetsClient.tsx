'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Category, Budget, Transaction, IncomeConfig } from '@/types'

interface Props {
  categories: Category[]
  budgets: Budget[]
  transactions: Transaction[]
  userId: string
  currentMonth: string
  incomeConfig: IncomeConfig | null
}

export default function BudgetsClient({ categories, budgets, transactions, userId, currentMonth, incomeConfig }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Income config state
  const [showIncomeForm, setShowIncomeForm] = useState(false)
  const [salary, setSalary] = useState(String(incomeConfig?.salary ?? ''))
  const [otherIncome, setOtherIncome] = useState(String(incomeConfig?.other_income ?? ''))
  const [incomeLoading, setIncomeLoading] = useState(false)
  const [incomeError, setIncomeError] = useState('')

  const router = useRouter()
  const supabase = createClient()

  const spendByCategory = useMemo(() => {
    const map = new Map<string, number>()
    transactions.forEach(t => {
      if (t.category_id) {
        map.set(t.category_id, (map.get(t.category_id) || 0) + Number(t.amount))
      }
    })
    return map
  }, [transactions])

  const totalExpenses = useMemo(() => transactions.reduce((s, t) => s + Number(t.amount), 0), [transactions])

  const totalRevenue = (incomeConfig?.salary ?? 0) + (incomeConfig?.other_income ?? 0)
  const reste = totalRevenue - totalExpenses
  const isPositiveBalance = reste >= 0

  const overallBudget = budgets.find(b => !b.category_id)
  const categoryBudgets = budgets.filter(b => b.category_id)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Montant invalide')
      return
    }
    setLoading(true)

    const payload = {
      user_id: userId,
      category_id: categoryId || null,
      month: currentMonth,
      amount: Number(amount),
    }

    const { error: dbError } = editId
      ? await supabase.from('budgets').update(payload).eq('id', editId)
      : await supabase.from('budgets').insert(payload)

    if (dbError) {
      setError(dbError.message)
    } else {
      setShowForm(false)
      setCategoryId('')
      setAmount('')
      setEditId(null)
      router.refresh()
    }
    setLoading(false)
  }

  const handleEdit = (b: Budget) => {
    setCategoryId(b.category_id || '')
    setAmount(String(b.amount))
    setEditId(b.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce budget ?')) return
    await supabase.from('budgets').delete().eq('id', id)
    router.refresh()
  }

  const handleIncomeSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIncomeError('')
    const salaryVal = Number(salary)
    const otherVal = Number(otherIncome)
    if (isNaN(salaryVal) || salaryVal < 0 || isNaN(otherVal) || otherVal < 0) {
      setIncomeError('Montants invalides')
      return
    }
    setIncomeLoading(true)
    const payload = {
      user_id: userId,
      month: currentMonth,
      salary: salaryVal,
      other_income: otherVal,
    }
    const { error: dbError } = incomeConfig
      ? await supabase.from('income_config').update(payload).eq('id', incomeConfig.id)
      : await supabase.from('income_config').insert(payload)

    if (dbError) {
      setIncomeError(dbError.message)
    } else {
      setShowIncomeForm(false)
      router.refresh()
    }
    setIncomeLoading(false)
  }

  const openIncomeForm = () => {
    setSalary(String(incomeConfig?.salary ?? ''))
    setOtherIncome(String(incomeConfig?.other_income ?? ''))
    setIncomeError('')
    setShowIncomeForm(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Budgets — {currentMonth}</h1>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setCategoryId(''); setAmount('') }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
        >
          + Ajouter
        </button>
      </div>

      {/* Budget form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold mb-4">{editId ? 'Modifier le budget' : 'Nouveau budget'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie <span className="font-normal text-gray-400">(vide = global)</span></label>
                <select
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Budget global (toutes catégories)</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plafond mensuel (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                  placeholder="Ex : 3000.00"
                />
                <p className="text-xs text-gray-400 mt-1">Montant maximum autorisé pour ce mois</p>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={loading} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50">
                  {loading ? 'Enregistrement…' : 'Enregistrer'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditId(null) }} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Income config modal */}
      {showIncomeForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold mb-1">Revenus du mois</h2>
            <p className="text-sm text-gray-400 mb-4">{currentMonth}</p>
            <form onSubmit={handleIncomeSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salaire mensuel (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={salary}
                  onChange={e => setSalary(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex : 8000.00"
                />
                <p className="text-xs text-gray-400 mt-1">Votre salaire net perçu ce mois</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Autres revenus (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={otherIncome}
                  onChange={e => setOtherIncome(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex : 500.00"
                />
                <p className="text-xs text-gray-400 mt-1">Freelance, loyers, primes, etc.</p>
              </div>
              {incomeError && <p className="text-red-500 text-sm">{incomeError}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={incomeLoading} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50">
                  {incomeLoading ? 'Enregistrement…' : 'Enregistrer'}
                </button>
                <button type="button" onClick={() => setShowIncomeForm(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revenus / Reste cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Salaire mensuel */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Salaire mensuel</span>
            <button onClick={openIncomeForm} className="text-blue-500 text-sm hover:text-blue-700" title="Modifier">✏️</button>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {(incomeConfig?.salary ?? 0).toFixed(2)} <span className="text-base font-normal text-gray-400">MAD</span>
          </p>
        </div>

        {/* Autres revenus */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Autres revenus</span>
            <button onClick={openIncomeForm} className="text-blue-500 text-sm hover:text-blue-700" title="Modifier">✏️</button>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {(incomeConfig?.other_income ?? 0).toFixed(2)} <span className="text-base font-normal text-gray-400">MAD</span>
          </p>
        </div>

        {/* Reste / Bénéfice */}
        <div className={`rounded-xl p-4 shadow-sm border ${isPositiveBalance ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
          <div className="mb-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Reste / Bénéfice</span>
          </div>
          <p className={`text-2xl font-bold ${isPositiveBalance ? 'text-emerald-700' : 'text-red-600'}`}>
            <span className="mr-1">{isPositiveBalance ? '✅' : '⚠️'}</span>
            {isPositiveBalance ? '+' : ''}{reste.toFixed(2)} <span className="text-base font-normal text-gray-500">MAD</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {totalRevenue.toFixed(2)} revenus − {totalExpenses.toFixed(2)} dépenses
          </p>
        </div>
      </div>

      {!incomeConfig && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700 flex items-center gap-2">
          <span>💡</span>
          <span>
            Renseignez votre{' '}
            <button onClick={openIncomeForm} className="font-semibold underline hover:text-amber-900">
              salaire mensuel
            </button>{' '}
            pour calculer votre reste / bénéfice.
          </span>
        </div>
      )}

      {/* Overall Budget */}
      {overallBudget ? (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-gray-800">Budget global</span>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(overallBudget)} className="text-blue-500 text-sm">✏️</button>
              <button onClick={() => handleDelete(overallBudget.id)} className="text-red-400 text-sm">🗑️</button>
            </div>
          </div>
          {(() => {
            const pct = Math.min(100, (totalExpenses / Number(overallBudget.amount)) * 100)
            return (
              <>
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>{totalExpenses.toFixed(2)} MAD dépensés</span>
                  <span>sur {Number(overallBudget.amount).toFixed(2)} MAD</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className={`h-3 rounded-full transition-all ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-orange-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">{pct.toFixed(0)}% utilisé</p>
              </>
            )
          })()}
        </div>
      ) : (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400">
          <p>Pas de budget global défini.</p>
          <button onClick={() => { setShowForm(true); setCategoryId(''); setAmount('') }} className="text-emerald-600 text-sm mt-1 hover:underline">+ Définir un budget global</button>
        </div>
      )}

      {/* Category Budgets */}
      {categoryBudgets.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-700 mb-3">Budgets par catégorie</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categoryBudgets.map(b => {
              const cat = b.categories
              const spent = spendByCategory.get(b.category_id!) || 0
              const pct = Math.min(100, (spent / Number(b.amount)) * 100)
              return (
                <div key={b.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat?.icon || '📦'}</span>
                      <span className="font-medium text-gray-800">{cat?.name || 'Catégorie'}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(b)} className="text-blue-500 text-sm">✏️</button>
                      <button onClick={() => handleDelete(b.id)} className="text-red-400 text-sm">🗑️</button>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 mb-1">
                    <span>{spent.toFixed(2)} MAD</span>
                    <span>/ {Number(b.amount).toFixed(2)} MAD</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-orange-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{pct.toFixed(0)}%</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
