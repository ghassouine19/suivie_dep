'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Category, RecurringTransaction } from '@/types'

interface Props {
  recurring: RecurringTransaction[]
  categories: Category[]
  userId: string
}

const FREQ_LABELS: Record<string, string> = {
  weekly: 'Hebdomadaire',
  monthly: 'Mensuel',
  yearly: 'Annuel',
}

const FREQ_ICONS: Record<string, string> = {
  weekly: '📅',
  monthly: '🗓️',
  yearly: '📆',
}

const emptyForm = {
  title: '',
  amount: '',
  type: 'expense' as 'expense' | 'income',
  category_id: '',
  frequency: 'monthly' as 'weekly' | 'monthly' | 'yearly',
  next_date: new Date().toISOString().slice(0, 10),
  is_active: true,
}

export default function RecurringClient({ recurring, categories, userId }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const openAdd = () => {
    setForm(emptyForm)
    setEditId(null)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) { setError('Le titre est requis'); return }
    if (!form.amount || Number(form.amount) <= 0) { setError('Montant invalide'); return }
    setLoading(true)
    const payload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      category_id: form.category_id || null,
      frequency: form.frequency,
      next_date: form.next_date,
      is_active: form.is_active,
      user_id: userId,
    }
    const { error: dbErr } = editId
      ? await supabase.from('recurring_transactions').update(payload).eq('id', editId)
      : await supabase.from('recurring_transactions').insert(payload)
    if (dbErr) setError(dbErr.message)
    else { setShowForm(false); setForm(emptyForm); setEditId(null); router.refresh() }
    setLoading(false)
  }

  const handleEdit = (r: RecurringTransaction) => {
    setForm({
      title: r.title,
      amount: String(r.amount),
      type: r.type,
      category_id: r.category_id || '',
      frequency: r.frequency,
      next_date: r.next_date,
      is_active: r.is_active,
    })
    setEditId(r.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette règle récurrente ?')) return
    await supabase.from('recurring_transactions').delete().eq('id', id)
    router.refresh()
  }

  const toggleActive = async (r: RecurringTransaction) => {
    await supabase.from('recurring_transactions').update({ is_active: !r.is_active }).eq('id', r.id)
    router.refresh()
  }

  const activeCount = recurring.filter(r => r.is_active).length
  const monthlyTotal = recurring
    .filter(r => r.is_active && r.frequency === 'monthly')
    .reduce((s, r) => s + (r.type === 'expense' ? -Number(r.amount) : Number(r.amount)), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions récurrentes</h1>
          <p className="text-gray-500 text-sm mt-1">Automatisez loyer, salaire, abonnements…</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
        >
          + Ajouter
        </button>
      </div>

      {/* Stats Cards */}
      {recurring.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Règles actives</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{activeCount}</p>
          </div>
          <div className={`rounded-xl p-5 shadow-sm border ${monthlyTotal >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <p className="text-sm text-gray-500">Impact mensuel net</p>
            <p className={`text-2xl font-bold mt-1 ${monthlyTotal >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {monthlyTotal >= 0 ? '+' : ''}{monthlyTotal.toFixed(2)} MAD
            </p>
          </div>
          <div className="bg-blue-50 rounded-xl p-5 shadow-sm border border-blue-200">
            <p className="text-sm text-gray-500">Prochaine échéance</p>
            <p className="text-lg font-bold text-blue-700 mt-1">
              {recurring.filter(r => r.is_active).sort((a, b) => a.next_date.localeCompare(b.next_date))[0]?.next_date || '—'}
            </p>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
        <span className="text-2xl flex-shrink-0">💡</span>
        <div>
          <p className="font-medium text-blue-800 text-sm">Comment ça marche ?</p>
          <p className="text-blue-700 text-sm mt-0.5">
            Les règles actives sont appliquées automatiquement quand vous ouvrez le tableau de bord.
            Chaque occurrence est créée comme une vraie transaction dans vos comptes.
          </p>
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editId ? 'Modifier la règle' : 'Nouvelle règle récurrente'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Loyer, Salaire, Netflix…"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Montant (MAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value as 'expense' | 'income' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="expense">Dépense</option>
                    <option value="income">Revenu</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fréquence</label>
                  <select
                    value={form.frequency}
                    onChange={e => setForm(f => ({ ...f, frequency: e.target.value as 'weekly' | 'monthly' | 'yearly' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="weekly">Hebdomadaire</option>
                    <option value="monthly">Mensuel</option>
                    <option value="yearly">Annuel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prochaine date</label>
                  <input
                    type="date"
                    value={form.next_date}
                    onChange={e => setForm(f => ({ ...f, next_date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                <select
                  value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Sans catégorie</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span className="text-sm font-medium text-gray-700">Règle active</span>
              </label>
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditId(null) }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {recurring.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <p className="text-5xl mb-4">🔄</p>
          <p className="text-lg font-semibold text-gray-700 mb-2">Aucune règle récurrente</p>
          <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
            Automatisez votre loyer, vos abonnements, votre salaire… Économisez du temps chaque mois.
          </p>
          <button
            onClick={openAdd}
            className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 font-semibold text-sm"
          >
            + Créer ma première règle
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {['monthly', 'weekly', 'yearly'].map(freq => {
            const items = recurring.filter(r => r.frequency === freq)
            if (items.length === 0) return null
            return (
              <div key={freq}>
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <span>{FREQ_ICONS[freq]}</span> {FREQ_LABELS[freq]}
                </h2>
                <div className="space-y-2">
                  {items.map(r => (
                    <div
                      key={r.id}
                      className={`bg-white rounded-xl p-4 shadow-sm border flex items-center gap-4 transition-opacity ${
                        r.is_active ? 'border-gray-100' : 'border-gray-200 opacity-50'
                      }`}
                    >
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${
                        r.type === 'expense' ? 'bg-red-50' : 'bg-emerald-50'
                      }`}>
                        {r.categories?.icon || (r.type === 'expense' ? '💸' : '💰')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{r.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Prochain : <span className="font-medium text-gray-700">{r.next_date}</span>
                          {r.categories && <span className="ml-2 text-gray-400">· {r.categories.icon} {r.categories.name}</span>}
                        </p>
                      </div>
                      <span className={`font-bold tabular-nums text-sm flex-shrink-0 ${
                        r.type === 'expense' ? 'text-red-600' : 'text-emerald-600'
                      }`}>
                        {r.type === 'expense' ? '−' : '+'}{Number(r.amount).toFixed(2)} MAD
                      </span>
                      <button
                        onClick={() => toggleActive(r)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors flex-shrink-0 ${
                          r.is_active
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        {r.is_active ? 'Actif' : 'Inactif'}
                      </button>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={() => handleEdit(r)} className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">✏️</button>
                        <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
