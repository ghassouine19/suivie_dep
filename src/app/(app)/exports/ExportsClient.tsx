'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface Props {
  userId: string
}

export default function ExportsClient({ userId }: Props) {
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'))
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const [year, mon] = month.split('-')
    const start = `${year}-${mon}-01`
    const lastDay = new Date(Number(year), Number(mon), 0).getDate()
    const end = `${year}-${mon}-${lastDay}`

    const { data } = await supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', userId)
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: true })

    return data || []
  }

  const exportCSV = async () => {
    setLoading(true)
    const data = await fetchData()

    const rows = [
      ['Date', 'Type', 'Catégorie', 'Montant (MAD)', 'Note'],
      ...data.map(t => [
        t.date,
        t.type === 'expense' ? 'Dépense' : 'Revenu',
        t.categories?.name || '',
        Number(t.amount).toFixed(2),
        t.note || '',
      ])
    ]

    const csv = rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `budget-maroc-${month}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setLoading(false)
  }

  const exportPDF = async () => {
    setLoading(true)
    const data = await fetchData()

    const { default: jsPDF } = await import('jspdf')
    const { default: autoTable } = await import('jspdf-autotable')

    const doc = new jsPDF()
    const [year, mon] = month.split('-')
    const monthLabel = format(new Date(Number(year), Number(mon) - 1, 1), 'MMMM yyyy', { locale: fr })

    const totalExpenses = data.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
    const totalIncome = data.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)

    // Title
    doc.setFontSize(20)
    doc.setTextColor(5, 150, 105)
    doc.text('Budget Maroc', 14, 20)
    doc.setFontSize(14)
    doc.setTextColor(50, 50, 50)
    doc.text(`Résumé du mois - ${monthLabel}`, 14, 30)

    // Summary
    doc.setFontSize(12)
    doc.setTextColor(80, 80, 80)
    doc.text(`Total dépenses: ${totalExpenses.toFixed(2)} MAD`, 14, 45)
    doc.text(`Total revenus: ${totalIncome.toFixed(2)} MAD`, 14, 53)
    doc.text(`Solde: ${(totalIncome - totalExpenses).toFixed(2)} MAD`, 14, 61)

    // Table
    autoTable(doc, {
      startY: 70,
      head: [['Date', 'Type', 'Catégorie', 'Montant (MAD)', 'Note']],
      body: data.map(t => [
        t.date,
        t.type === 'expense' ? 'Dépense' : 'Revenu',
        t.categories?.name || '-',
        Number(t.amount).toFixed(2),
        t.note || '-',
      ]),
      headStyles: { fillColor: [5, 150, 105] },
      alternateRowStyles: { fillColor: [240, 253, 244] },
    })

    doc.save(`resume-du-mois-${month}.pdf`)
    setLoading(false)
  }

  const [year, mon] = month.split('-')
  const monthLabel = month ? format(new Date(Number(year), Number(mon) - 1, 1), 'MMMM yyyy', { locale: fr }) : ''

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Exports</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 mb-4">Sélectionner le mois</h2>
        <input
          type="month"
          value={month}
          onChange={e => setMonth(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {monthLabel && <p className="text-gray-500 mt-2 capitalize">{monthLabel}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl mb-3">📊</div>
          <h3 className="font-bold text-gray-800 mb-2">Export CSV</h3>
          <p className="text-gray-500 text-sm mb-4">
            Exportez vos transactions au format CSV. Compatible avec Excel, Google Sheets, et tous les tableurs.
          </p>
          <button
            onClick={exportCSV}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Génération...' : '⬇️ Télécharger CSV'}
          </button>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl mb-3">📄</div>
          <h3 className="font-bold text-gray-800 mb-2">Résumé du mois (PDF)</h3>
          <p className="text-gray-500 text-sm mb-4">
            Générez un PDF formaté &quot;Résumé du mois&quot;. Idéal pour vos dossiers banque, location, bourse ou visa.
          </p>
          <button
            onClick={exportPDF}
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? 'Génération...' : '⬇️ Télécharger PDF'}
          </button>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
        <p className="text-emerald-700 text-sm font-medium">💡 Conseil</p>
        <p className="text-emerald-600 text-sm mt-1">
          Le PDF &quot;Résumé du mois&quot; inclut toutes vos transactions, le total des dépenses, revenus et solde.
          Parfait pour justifier vos finances auprès d&apos;une banque, d&apos;un propriétaire ou d&apos;une ambassade.
        </p>
      </div>
    </div>
  )
}
