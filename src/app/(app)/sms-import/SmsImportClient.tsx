'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Category } from '@/types'

interface ParsedTransaction {
  amount: number
  type: 'expense' | 'income'
  date: string
  note: string
  category_id: string
}

interface Props {
  categories: Category[]
  userId: string
}

function parseSmsText(text: string): ParsedTransaction | null {
  // Common Moroccan bank/telecom SMS patterns
  // CIH, Attijariwafa, BMCE, Marjane, Orange, IAM, INWI patterns

  // Extract amount - various patterns
  const amountPatterns = [
    /(?:montant|amount|somme)[:\s]+(\d+(?:[.,]\d{1,2})?)\s*(?:mad|dh|dirham)?/i,
    /(\d+(?:[.,]\d{1,2})?)\s*(?:mad|dh|dirham)/i,
    /(?:retrait|achat|paiement|virement|recharge)[^\d]*(\d+(?:[.,]\d{1,2})?)/i,
    /(?:credit|credited)[:\s]+(\d+(?:[.,]\d{1,2})?)/i,
    /(\d+(?:[.,]\d{1,2})?)\s*(?:dhs)/i,
  ]

  let amount: number | null = null
  for (const pattern of amountPatterns) {
    const match = text.match(pattern)
    if (match) {
      amount = parseFloat(match[1].replace(',', '.'))
      break
    }
  }

  if (!amount || isNaN(amount) || amount <= 0) return null

  // Determine type
  const isIncome = /(?:credit|reçu|reception|received|virement reçu|salaire|solde rechargé)/i.test(text)
  const type: 'expense' | 'income' = isIncome ? 'income' : 'expense'

  // Extract date
  let date = new Date().toISOString().slice(0, 10)
  const datePatterns = [
    /(\d{2})\/(\d{2})\/(\d{4})/,
    /(\d{4})-(\d{2})-(\d{2})/,
    /(\d{2})-(\d{2})-(\d{4})/,
  ]
  for (const pattern of datePatterns) {
    const match = text.match(pattern)
    if (match) {
      if (pattern === datePatterns[0]) {
        date = `${match[3]}-${match[2]}-${match[1]}`
      } else if (pattern === datePatterns[1]) {
        date = match[0]
      } else {
        date = `${match[3]}-${match[2]}-${match[1]}`
      }
      break
    }
  }

  return {
    amount,
    type,
    date,
    note: text.slice(0, 100),
    category_id: '',
  }
}

export default function SmsImportClient({ categories, userId }: Props) {
  const [smsText, setSmsText] = useState('')
  const [parsed, setParsed] = useState<ParsedTransaction | null>(null)
  const [parseError, setParseError] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleParse = () => {
    setParseError('')
    setParsed(null)
    setSuccess(false)

    if (!smsText.trim()) {
      setParseError('Veuillez coller un SMS')
      return
    }

    const result = parseSmsText(smsText)
    if (!result) {
      setParseError("Impossible d'extraire le montant de ce SMS. Vérifiez le format ou saisissez manuellement.")
      return
    }
    setParsed(result)
  }

  const handleConfirm = async () => {
    if (!parsed) return
    setSaving(true)

    const { error } = await supabase.from('transactions').insert({
      user_id: userId,
      amount: parsed.amount,
      type: parsed.type,
      category_id: parsed.category_id || null,
      date: parsed.date,
      note: parsed.note,
    })

    if (error) {
      setParseError(error.message)
    } else {
      setSuccess(true)
      setSmsText('')
      setParsed(null)
      router.refresh()
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Import SMS</h1>
      <p className="text-gray-600">
        Collez le texte d&apos;un SMS bancaire ou de recharge pour créer automatiquement une transaction.
      </p>

      {/* Examples */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="font-medium text-blue-800 mb-2">📋 Exemples de SMS supportés :</p>
        <div className="space-y-1 text-sm text-blue-700 font-mono">
          <p>&quot;Paiement 250.00 MAD ref: 12345 le 15/03/2024&quot;</p>
          <p>&quot;Retrait 500 DH le 10/03/2024 à 14:30&quot;</p>
          <p>&quot;Votre compte a été crédité de 3000.00 MAD le 01/03/2024&quot;</p>
          <p>&quot;Recharge 50 MAD effectuée avec succès&quot;</p>
        </div>
      </div>

      {/* SMS Input */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-2">Texte du SMS</label>
        <textarea
          value={smsText}
          onChange={e => setSmsText(e.target.value)}
          rows={4}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm text-gray-900"
          placeholder="Collez le texte de votre SMS ici..."
        />
        <button
          onClick={handleParse}
          className="mt-3 bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700"
        >
          🔍 Analyser
        </button>
      </div>

      {parseError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          {parseError}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700">
          ✅ Transaction créée avec succès !
        </div>
      )}

      {/* Draft / Preview */}
      {parsed && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">📝 Transaction détectée — Confirmez</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Montant (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={parsed.amount}
                  onChange={e => setParsed(p => p ? { ...p, amount: Number(e.target.value) } : p)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={parsed.type}
                  onChange={e => setParsed(p => p ? { ...p, type: e.target.value as 'expense' | 'income' } : p)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="expense">Dépense</option>
                  <option value="income">Revenu</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={parsed.date}
                onChange={e => setParsed(p => p ? { ...p, date: e.target.value } : p)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
              <select
                value={parsed.category_id}
                onChange={e => setParsed(p => p ? { ...p, category_id: e.target.value } : p)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Sans catégorie</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
              <input
                type="text"
                value={parsed.note}
                onChange={e => setParsed(p => p ? { ...p, note: e.target.value } : p)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleConfirm}
                disabled={saving}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? 'Enregistrement...' : '✅ Confirmer et enregistrer'}
              </button>
              <button
                onClick={() => setParsed(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
