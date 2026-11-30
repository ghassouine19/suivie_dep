'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { SavingsGoal } from '@/types'

interface Props {
  goals: SavingsGoal[]
  userId: string
}

const GOAL_ICONS = ['🎯', '🚗', '🏠', '✈️', '💍', '📱', '🎓', '💻', '🏖️', '🏋️', '🎸', '💰', '🛒', '🏥', '👶', '🌍']
const GOAL_COLORS = ['#059669', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1']

const emptyForm = {
  name: '',
  target_amount: '',
  current_amount: '0',
  deadline: '',
  icon: '🎯',
  color: '#059669',
}

function daysUntil(date: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = new Date(date).getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function GoalsClient({ goals, userId }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null)
  const [depositAmount, setDepositAmount] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const openAdd = () => { setForm(emptyForm); setEditId(null); setShowForm(true) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('Nom requis'); return }
    if (!form.target_amount || Number(form.target_amount) <= 0) { setError('Montant cible invalide'); return }
    setLoading(true)
    const payload = {
      name: form.name.trim(),
      target_amount: Number(form.target_amount),
      current_amount: Number(form.current_amount) || 0,
      deadline: form.deadline || null,
      icon: form.icon,
      color: form.color,
      user_id: userId,
    }
    const { error: dbErr } = editId
      ? await supabase.from('savings_goals').update(payload).eq('id', editId)
      : await supabase.from('savings_goals').insert(payload)
    if (dbErr) setError(dbErr.message)
    else { setShowForm(false); setForm(emptyForm); setEditId(null); router.refresh() }
    setLoading(false)
  }

  const handleEdit = (g: SavingsGoal) => {
    setForm({
      name: g.name,
      target_amount: String(g.target_amount),
      current_amount: String(g.current_amount),
      deadline: g.deadline || '',
      icon: g.icon,
      color: g.color,
    })
    setEditId(g.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet objectif ?')) return
    await supabase.from('savings_goals').delete().eq('id', id)
    router.refresh()
  }

  const handleDeposit = async (g: SavingsGoal) => {
    const amt = Number(depositAmount)
    if (!depositAmount || isNaN(amt) || amt === 0) return
    const newAmt = Math.max(0, Number(g.current_amount) + amt)
    await supabase.from('savings_goals').update({ current_amount: newAmt }).eq('id', g.id)
    setDepositGoalId(null)
    setDepositAmount('')
    router.refresh()
  }

  const totalTargets = goals.reduce((s, g) => s + Number(g.target_amount), 0)
  const totalSaved = goals.reduce((s, g) => s + Number(g.current_amount), 0)
  const completedGoals = goals.filter(g => Number(g.current_amount) >= Number(g.target_amount)).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Objectifs d&apos;épargne</h1>
          <p className="text-gray-500 text-sm mt-1">Suivez votre progression vers vos rêves</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
        >
          + Nouvel objectif
        </button>
      </div>

      {/* Stats */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Épargne totale</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{totalSaved.toFixed(2)} MAD</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Objectifs atteints</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{completedGoals} / {goals.length}</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Encore à économiser</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{Math.max(0, totalTargets - totalSaved).toFixed(2)} MAD</p>
          </div>
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editId ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l&apos;objectif</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Voyage, Voiture, Mariage…"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Montant cible (MAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.target_amount}
                    onChange={e => setForm(f => ({ ...f, target_amount: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Épargné (MAD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.current_amount}
                    onChange={e => setForm(f => ({ ...f, current_amount: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date limite (optionnel)</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Icône</label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_ICONS.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, icon }))}
                      className={`text-xl p-2 rounded-lg border-2 transition-all ${form.icon === icon ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Couleur</label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, color }))}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === color ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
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

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <p className="text-5xl mb-4">🏆</p>
          <p className="text-lg font-semibold text-gray-700 mb-2">Aucun objectif défini</p>
          <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
            Créez votre premier objectif d&apos;épargne : voyage, voiture, études, mariage…
          </p>
          <button
            onClick={openAdd}
            className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 font-semibold text-sm"
          >
            + Créer mon premier objectif
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(g => {
            const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100)
            const remaining = Math.max(0, Number(g.target_amount) - Number(g.current_amount))
            const done = pct >= 100
            const days = g.deadline ? daysUntil(g.deadline) : null

            return (
              <div
                key={g.id}
                className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${done ? 'border-emerald-300 bg-emerald-50' : 'border-gray-100'}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ backgroundColor: g.color + '22' }}
                    >
                      {g.icon}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-lg">{g.name}</p>
                      {done && <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">✅ Atteint !</span>}
                      {!done && g.deadline && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${days !== null && days <= 30 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                          {days !== null && days > 0 ? `${days} jours restants` : days === 0 ? "Aujourd'hui !" : 'Délai dépassé'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(g)} className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">✏️</button>
                    <button onClick={() => handleDelete(g.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">🗑️</button>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-gray-900">{Number(g.current_amount).toFixed(2)} MAD</span>
                    <span className="text-gray-500">{Number(g.target_amount).toFixed(2)} MAD</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: done ? '#059669' : g.color }}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-xs font-semibold" style={{ color: done ? '#059669' : g.color }}>{pct.toFixed(0)}%</span>
                    {!done && <span className="text-xs text-gray-400">Reste : {remaining.toFixed(2)} MAD</span>}
                  </div>
                </div>

                {/* Quick deposit */}
                {!done && (
                  <div>
                    {depositGoalId === g.id ? (
                      <div className="flex gap-2 mt-2">
                        <input
                          type="number"
                          step="0.01"
                          value={depositAmount}
                          onChange={e => setDepositAmount(e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="Montant (MAD)"
                          autoFocus
                        />
                        <button
                          onClick={() => handleDeposit(g)}
                          className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-700"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => { setDepositGoalId(null); setDepositAmount('') }}
                          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setDepositGoalId(g.id); setDepositAmount('') }}
                        className="w-full text-sm font-medium text-emerald-700 border border-emerald-200 rounded-lg py-1.5 hover:bg-emerald-50 transition-colors mt-1"
                      >
                        + Ajouter une épargne
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
