'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { useState } from 'react'

interface AppNavProps {
  user: User
}

const navItems = [
  { href: '/dashboard', label: 'Tableau de bord', shortLabel: 'Dashboard', icon: '📊' },
  { href: '/transactions', label: 'Transactions', shortLabel: 'Transactions', icon: '💸' },
  { href: '/categories', label: 'Catégories', shortLabel: 'Catégories', icon: '🏷️' },
  { href: '/budgets', label: 'Budgets', shortLabel: 'Budgets', icon: '🎯' },
  { href: '/recurring', label: 'Récurrentes', shortLabel: 'Récurrentes', icon: '🔄' },
  { href: '/goals', label: 'Objectifs', shortLabel: 'Objectifs', icon: '🏆' },
  { href: '/exports', label: 'Exports', shortLabel: 'Exports', icon: '📄' },
  { href: '/sms-import', label: 'Import SMS', shortLabel: 'SMS', icon: '📱' },
  { href: '/settings', label: 'Paramètres', shortLabel: 'Réglages', icon: '⚙️' },
]

const bottomNavItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/transactions', label: 'Transactions', icon: '💸' },
  { href: '/budgets', label: 'Budgets', icon: '🎯' },
  { href: '/goals', label: 'Objectifs', icon: '🏆' },
  { href: '/exports', label: 'Exports', icon: '📄' },
]

export default function AppNav({ user }: AppNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2 font-bold text-emerald-700">
                <span>🇲🇦</span> Budget Maroc
              </Link>
              <div className="hidden md:flex items-center gap-1">
                {navItems.map(item => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      pathname.startsWith(item.href)
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 hidden sm:block">{user.email}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:text-red-700 font-medium hidden md:block"
              >
                Déconnexion
              </button>
              {/* Hamburger menu button for mobile */}
              <button
                onClick={() => setMenuOpen(o => !o)}
                className="md:hidden flex flex-col justify-center items-center w-9 h-9 rounded-lg hover:bg-gray-100 gap-1.5"
                aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={menuOpen}
              >
                <span className={`block w-5 h-0.5 bg-gray-600 transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                <span className={`block w-5 h-0.5 bg-gray-600 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
                <span className={`block w-5 h-0.5 bg-gray-600 transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-20" onClick={() => setMenuOpen(false)}>
          <div
            className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-4 py-2">
              {navItems.map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                    pathname.startsWith(item.href)
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
              <div className="border-t border-gray-100 mt-2 pt-2 pb-2">
                <p className="text-xs text-gray-400 px-3 mb-2">{user.email}</p>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-3 w-full text-left rounded-lg text-sm font-medium text-red-500 hover:bg-red-50"
                >
                  <span className="text-xl">🚪</span>
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom navigation bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-10 safe-area-inset-bottom">
        <div className="grid grid-cols-5 h-16">
          {bottomNavItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
                pathname.startsWith(item.href)
                  ? 'text-emerald-700'
                  : 'text-gray-500'
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span className="truncate px-1 text-[10px]">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

