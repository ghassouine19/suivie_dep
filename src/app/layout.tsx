import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Budget Maroc - Suivi des dépenses',
  description: 'Gérez votre budget au Maroc. Export PDF/CSV pour dossier banque, location, bourse ou visa.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
