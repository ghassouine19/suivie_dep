'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Category } from '@/types'
import { DEFAULT_CATEGORIES } from '@/types'

interface Props {
  categories: Category[]
  userId: string
}

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#f97316', '#8b5cf6', '#06b6d4', '#92400e', '#a3e635', '#14b8a6']
const ICONS = ['💰', '🍔', '🚗', '🏠', '📚', '💳', '📱', '☕', '💊', '👕', '🎮', '🧾', '💵', '📦', '✈️', '🛒', '🎓', '⚡']

interface FormData {
  name: string
  color: string
  icon: string
}

const emptyForm: FormData = { name: '', color: '#6366f1', icon: '💰' }

export default function CategoriesClient({ categories, userId }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [editId, setEditId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingDefaults, setLoadingDefaults] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError('Nom requis')
      return
    }
    setLoading(true)
    const payload = { name: form.name.trim(), color: form.color, icon: form.icon, user_id: userId }
    const { error: dbError } = editId
      ? await supabase.from('categories').update(payload).eq('id', editId)
      : await supabase.from('categories').insert(payload)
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

  const handleEdit = (c: Category) => {
    setForm({ name: c.name, color: c.color, icon: c.icon })
    setEditId(c.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return
    await supabase.from('categories').delete().eq('id', id)
    router.refresh()
  }

  const handleCreateDefaults = async () => {
    setLoadingDefaults(true)
    setError('')
    const existingNames = new Set(categories.map(c => c.name.toLowerCase()))
    const toInsert = DEFAULT_CATEGORIES
      .filter(c => !existingNames.has(c.name.toLowerCase()))
      .map(c => ({ name: c.name, color: c.color, icon: c.icon, user_id: userId }))

    if (toInsert.length === 0) {
      setLoadingDefaults(false)
      return
    }
    const { error: dbError } = await supabase.from('categories').insert(toInsert)
    if (dbError) {
      setError(dbError.message)
    } else {
      router.refresh()
    }
    setLoadingDefaults(false)
  }

  // Auto-seed default categories when none exist (guard prevents re-entry)
  //useEffect(() => {
    //if (categories.length === 0 && !loadingDefaults) {
      //handleCreateDefaults()
    //}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  //}, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
        <div className="flex gap-2">
          <button
            onClick={handleCreateDefaults}
            disabled={loadingDefaults}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-medium text-sm disabled:opacity-50"
          >
            {loadingDefaults ? 'Création…' : '✨ Catégories par défaut'}
          </button>
          <button
            onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm) }}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium"
          >
            + Ajouter
          </button>
        </div>
      </div>

      {error && !showForm && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold mb-4">{editId ? 'Modifier' : 'Nouvelle catégorie'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                  placeholder="Ex: Nourriture"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Icône</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, icon }))}
                      className={`text-xl p-2 rounded-lg border-2 ${form.icon === icon ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Couleur</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, color }))}
                      className={`w-8 h-8 rounded-full border-2 ${form.color === color ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {categories.map(c => (
          <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ backgroundColor: c.color + '22' }}>
                {c.icon}
              </div>
              <div>
                <p className="font-medium text-gray-800">{c.name}</p>
                <div className="w-3 h-3 rounded-full inline-block mt-1" style={{ backgroundColor: c.color }} />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(c)} className="text-blue-500 hover:text-blue-700 text-sm">✏️</button>
              <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-red-600 text-sm">🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-2">🏷️</p>
          {loadingDefaults ? (
            <>
              <p className="text-base font-medium text-gray-500 mb-1">Création des catégories par défaut…</p>
              <p className="text-sm text-gray-400">Veuillez patienter</p>
            </>
          ) : (
            <>
              <p className="text-base font-medium text-gray-500 mb-1">Aucune catégorie</p>
              <p className="text-sm text-gray-400 mb-4">Créez vos propres catégories ou démarrez avec les catégories par défaut.</p>
              <button
                onClick={handleCreateDefaults}
                disabled={loadingDefaults}
                className="bg-emerald-600 text-white px-5 py-2 rounded-lg hover:bg-emerald-700 font-medium text-sm disabled:opacity-50"
              >
                ✨ Créer des catégories par défaut
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
