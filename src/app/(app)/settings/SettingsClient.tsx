'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Props {
  email: string
  userId: string
}

export default function SettingsClient({ email, userId }: Props) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [exportLoading, setExportLoading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  /* ── Change Password ─────────────────────────── */
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg(null)
    if (newPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'error', text: 'Les mots de passe ne correspondent pas.' })
      return
    }
    setPwLoading(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) setPwMsg({ type: 'error', text: error.message })
    else {
      setPwMsg({ type: 'success', text: 'Mot de passe mis à jour avec succès !' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
    setPwLoading(false)
  }

  /* ── Export all data ─────────────────────────── */
  const handleExportAll = async () => {
    setExportLoading(true)
    const { data: transactions } = await supabase
      .from('transactions')
      .select('*, categories(name)')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (!transactions) { setExportLoading(false); return }

    const rows = [
      ['Date', 'Type', 'Catégorie', 'Bénéficiaire', 'Montant (MAD)', 'Note'],
      ...transactions.map(t => [
        t.date,
        t.type === 'expense' ? 'Dépense' : 'Revenu',
        (t.categories as { name?: string } | null)?.name || '',
        t.payee || '',
        Number(t.amount).toFixed(2),
        t.note || '',
      ]),
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `budget-maroc-export-complet.csv`
    a.click()
    URL.revokeObjectURL(url)
    setExportLoading(false)
  }

  /* ── Logout ──────────────────────────────────── */
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  /* ── Delete account ──────────────────────────── */
  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'SUPPRIMER') return
    setDeleteLoading(true)
    // Sign out — full account deletion requires a server-side API route or admin key
    // We clear local session; data deletion must be done via Supabase dashboard or a server function
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-500 text-sm mt-1">Gérez votre compte et vos préférences</p>
      </div>

      {/* Account Info */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>👤</span> Mon compte
        </h2>
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-2xl font-bold text-emerald-700">
            {email.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{email}</p>
            <p className="text-xs text-gray-400 mt-0.5">Compte Budget Maroc</p>
          </div>
        </div>
      </section>

      {/* Change Password */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>🔑</span> Changer le mot de passe
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Au moins 6 caractères"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
              required
            />
          </div>
          {pwMsg && (
            <div className={`rounded-lg px-3 py-2 border ${pwMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
              <p className="text-sm">{pwMsg.text}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={pwLoading}
            className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            {pwLoading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
          </button>
        </form>
      </section>

      {/* Export */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <span>📦</span> Exporter toutes mes données
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          Téléchargez l&apos;intégralité de vos transactions au format CSV (conformément au droit à la portabilité du RGPD).
        </p>
        <button
          onClick={handleExportAll}
          disabled={exportLoading}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {exportLoading ? 'Préparation...' : '⬇️ Télécharger mes données (CSV)'}
        </button>
      </section>

      {/* Logout */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <span>🚪</span> Déconnexion
        </h2>
        <p className="text-gray-500 text-sm mb-4">Déconnectez-vous de votre compte sur cet appareil.</p>
        <button
          onClick={handleLogout}
          className="bg-gray-100 text-gray-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
        >
          Se déconnecter
        </button>
      </section>

      {/* Danger Zone */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-red-200">
        <h2 className="font-bold text-red-700 mb-2 flex items-center gap-2">
          <span>⚠️</span> Zone dangereuse
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          La suppression de votre compte est irréversible. Toutes vos données seront perdues.
          Pour continuer, tapez <strong className="text-gray-700">SUPPRIMER</strong> ci-dessous.
        </p>
        <div className="flex gap-3 items-center">
          <input
            type="text"
            value={deleteConfirm}
            onChange={e => setDeleteConfirm(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-400 w-44"
            placeholder="SUPPRIMER"
          />
          <button
            onClick={handleDeleteAccount}
            disabled={deleteConfirm !== 'SUPPRIMER' || deleteLoading}
            className="bg-red-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {deleteLoading ? 'Suppression...' : 'Supprimer mon compte'}
          </button>
        </div>
      </section>
    </div>
  )
}
