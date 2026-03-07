'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Category, Budget, Transaction } from '@/types'

interface Props {
  categories: Category[]
  budgets: Budget[]
  transactions: Transaction[]
  userId: string
  currentMonth: string
}

export default function BudgetsClient({ categories, budgets, transactions, userId, currentMonth }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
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

  const totalSpend = useMemo(() => transactions.reduce((s, t) => s + Number(t.amount), 0), [transactions])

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

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold mb-4">{editId ? 'Modifier' : 'Nouveau budget'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie (vide = global)</label>
                <select
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Budget global</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Limite mensuelle (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                  placeholder="0.00"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={loading} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50">
                  {loading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditId(null) }} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
                  Annuler
                </button>
              </div>
            </form>
          </div>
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
            const pct = Math.min(100, (totalSpend / Number(overallBudget.amount)) * 100)
            return (
              <>
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>{totalSpend.toFixed(2)} MAD dépensés</span>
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
