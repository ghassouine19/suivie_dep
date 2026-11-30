'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { DEFAULT_CATEGORIES } from '@/types'
import { SupabaseConfigWarning } from '@/components/SupabaseConfigWarning'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Create default categories for the new user (best-effort; non-fatal if it fails)
    if (data.user) {
      const newUser = data.user
      const categoriesToInsert = DEFAULT_CATEGORIES.map(cat => ({
        user_id: newUser.id,
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
      }))
      const { error: catError } = await supabase.from('categories').insert(categoriesToInsert)
      if (catError) {
        console.warn('Could not seed default categories:', catError.message)
      }
    }

    router.push('/dashboard')
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-2xl mb-4">
            <span className="text-3xl">🇲🇦</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Budget Maroc</h1>
          <p className="text-gray-500 mt-1">Créez votre compte gratuit</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <SupabaseConfigWarning />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
              placeholder="votre@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
              placeholder="Au moins 6 caractères"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              required
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-100 space-y-2 text-center">
          <p className="text-gray-600 text-sm">
            Déjà un compte ?{' '}
            <Link href="/login" className="text-emerald-600 font-semibold hover:underline">
              Se connecter
            </Link>
          </p>
          <p>
            <Link href="/" className="text-gray-400 text-sm hover:text-gray-600 transition-colors">← Retour à l&apos;accueil</Link>
          </p>
        </div>
      </div>

      <p className="mt-6 text-xs text-gray-400">Développé par Ghassouine Abderrahmane</p>
    </div>
  )
}
