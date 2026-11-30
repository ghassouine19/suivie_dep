'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Transaction, Category } from '@/types'

interface Props {
  transactions: Transaction[]
  categories: Category[]
  userId: string
}

interface FormData {
  amount: string
  type: 'expense' | 'income'
  category_id: string
  date: string
  note: string
  payee: string
}

type SortKey = 'date' | 'amount'
type SortDir = 'asc' | 'desc'

const emptyForm: FormData = {
  amount: '',
  type: 'expense',
  category_id: '',
  date: new Date().toISOString().slice(0, 10),
  note: '',
  payee: '',
}

export default function TransactionsClient({ transactions, categories, userId }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all')
  const [filterCategory, setFilterCategory] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [filter, setFilter] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('date')

  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Montant invalide')
      return
    }
    if (!form.date) {
      setError('Date requise')
      return
    }

    setLoading(true)
    const payload = {
      amount: Number(form.amount),
      type: form.type,
      category_id: form.category_id || null,
      date: form.date,
      note: form.note || null,
      payee: form.payee || null,
      user_id: userId,
    }

    const { error: dbError } = editId
      ? await supabase.from('transactions').update(payload).eq('id', editId)
      : await supabase.from('transactions').insert(payload)

    if (dbError) {
      setError(dbError.message)
    } else {
      setShowForm(false)
      setForm(emptyForm)
      setEditId(null)
      router.refresh()
    }
    setLoading(false)
  }

  const handleEdit = (t: Transaction) => {
    setForm({
      amount: String(t.amount),
      type: t.type,
      category_id: t.category_id || '',
      date: t.date,
      note: t.note || '',
      payee: t.payee || '',
    })
    setEditId(t.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette transaction ?')) return
    await supabase.from('transactions').delete().eq('id', id)
    router.refresh()
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const openAdd = () => { setShowForm(true); setEditId(null); setForm(emptyForm) }

  const filtered = transactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false
    if (filterCategory && t.category_id !== filterCategory) return false
    if (dateFrom && t.date < dateFrom) return false
    if (dateTo && t.date > dateTo) return false
    if (filter) {
      const q = filter.toLowerCase()
      return (
        (t.categories?.name || '').toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q) ||
        (t.payee || '').toLowerCase().includes(q)
      )
    }
    return true
  })

  const hasActiveFilters = filter || filterType !== 'all' || filterCategory || dateFrom || dateTo
  const clearFilters = () => {
    setFilter('')
    setFilterType('all')
    setFilterCategory('')
    setDateFrom('')
    setDateTo('')
  }

  const sorted = [...filtered].sort((a, b) => {
    const cmp = sortKey === 'date'
      ? a.date.localeCompare(b.date)
      : Number(a.amount) - Number(b.amount)
    return sortDir === 'asc' ? cmp : -cmp
  })

  const totalExpenses = sorted
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0)
  const totalIncome = sorted
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount), 0)

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey !== col
      ? <span className="ml-1 text-gray-300">↕</span>
      : <span className="ml-1 text-emerald-600">{sortDir === 'asc' ? '↑' : '↓'}</span>

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
        <button
          onClick={openAdd}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
        >
          + Ajouter
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
        <input
          type="text"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="🔍 Rechercher par catégorie, bénéficiaire ou note…"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex flex-wrap gap-2">
          {/* Type filter */}
          <div className="flex rounded-lg overflow-hidden border border-gray-200 text-sm">
            {(['all', 'expense', 'income'] as const).map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 font-medium transition-colors ${filterType === t ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                {t === 'all' ? 'Tout' : t === 'expense' ? '↓ Dépenses' : '↑ Revenus'}
              </button>
            ))}
          </div>
          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Toutes catégories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>
          {/* Date range */}
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            title="Du"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            title="Au"
          />
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-3 py-1.5 text-sm text-red-500 hover:text-red-700 font-medium border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              ✕ Effacer
            </button>
          )}
        </div>
        {/* Quick stats */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 pt-1 border-t border-gray-50">
          <span>{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</span>
          <span className="text-red-500 font-medium">−{totalExpenses.toFixed(2)} MAD dépenses</span>
          <span className="text-emerald-600 font-medium">+{totalIncome.toFixed(2)} MAD revenus</span>
          <span className={`font-semibold ${totalIncome - totalExpenses >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            Solde : {totalIncome - totalExpenses >= 0 ? '+' : ''}{(totalIncome - totalExpenses).toFixed(2)} MAD
          </span>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold mb-4">{editId ? 'Modifier' : 'Nouvelle transaction'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Montant (MAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                    placeholder="Ex : 150.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value as 'expense' | 'income' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="expense">▼ Dépense</option>
                    <option value="income">▲ Revenu</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                <select
                  value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">— Sans catégorie —</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">💡 Créez des catégories pour mieux organiser vos transactions.</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bénéficiaire</label>
                  <input
                    type="text"
                    value={form.payee}
                    onChange={e => setForm(f => ({ ...f, payee: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Ex : Marjane, Total…"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note <span className="font-normal text-gray-400">(optionnel)</span></label>
                <input
                  type="text"
                  value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex : Courses semaine 3, Remboursement…"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? 'Enregistrement…' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm) }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <th
                  className="px-4 py-3 whitespace-nowrap cursor-pointer select-none hover:text-gray-700"
                  onClick={() => handleSort('date')}
                >
                  Date <SortIcon col="date" />
                </th>
                <th className="px-4 py-3 whitespace-nowrap">Catégorie</th>
                <th className="px-4 py-3 whitespace-nowrap">Type</th>
                <th className="px-4 py-3 whitespace-nowrap">Payé à</th>
                <th className="px-4 py-3">Note</th>
                <th
                  className="px-4 py-3 text-right whitespace-nowrap cursor-pointer select-none hover:text-gray-700"
                  onClick={() => handleSort('amount')}
                >
                  Montant (MAD) <SortIcon col="amount" />
                </th>
                <th className="px-4 py-3 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <p className="text-4xl mb-2">💸</p>
                    <p className="text-base font-medium text-gray-500 mb-1">Aucune transaction trouvée</p>
                    <p className="text-sm text-gray-400 mb-4">
                      {filter
                        ? 'Essayez un autre terme de recherche.'
                        : 'Commencez par ajouter votre première transaction.'}
                    </p>
                    {!filter && (
                      <button
                        onClick={openAdd}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium text-sm"
                      >
                        + Ajouter une transaction
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                sorted.map(t => (
                  <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{t.date}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <span>{t.categories?.icon || '📦'}</span>
                        <span className="text-gray-700">{t.categories?.name || 'Sans catégorie'}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        t.type === 'expense'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {t.type === 'expense' ? '▼ Dépense' : '▲ Revenu'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[120px] truncate">{t.payee || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">{t.note || '—'}</td>
                    <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${
                      t.type === 'expense' ? 'text-red-600' : 'text-emerald-600'
                    }`}>
                      {t.type === 'expense' ? '-' : '+'}{Number(t.amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(t)}
                        title="Modifier"
                        className="text-blue-500 hover:text-blue-700 mx-1"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        title="Supprimer"
                        className="text-red-400 hover:text-red-600 mx-1"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {sorted.length > 0 && (
          <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 flex flex-wrap justify-between gap-2">
            <span>{sorted.length} transaction{sorted.length !== 1 ? 's' : ''}</span>
            <span>
              Dépenses :{' '}
              <span className="font-semibold text-red-600">{totalExpenses.toFixed(2)} MAD</span>
              {' · '}
              Revenus :{' '}
              <span className="font-semibold text-emerald-600">{totalIncome.toFixed(2)} MAD</span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
