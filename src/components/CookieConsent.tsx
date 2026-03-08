'use client'

import { useEffect, useState } from 'react'

type ConsentValue = 'granted' | 'denied'

interface ConsentState {
  analytics_storage: ConsentValue
  ad_storage: ConsentValue
  ad_user_data: ConsentValue
  ad_personalization: ConsentValue
}

const CONSENT_KEY = 'cookie_consent_v1'

export { CONSENT_KEY }

type GtagFn = (...args: unknown[]) => void

function updateGoogleConsent(state: ConsentState) {
  const w = window as unknown as Record<string, unknown>
  if (typeof window !== 'undefined' && typeof w['gtag'] === 'function') {
    ;(w['gtag'] as GtagFn)('consent', 'update', state)
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY)
      if (!stored) {
        setVisible(true)
      }
    } catch {
      setVisible(true)
    }
  }, [])

  const handleAccept = () => {
    const state: ConsentState = {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    }
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(state))
    } catch {
      // storage unavailable – consent will be re-requested next visit
    }
    updateGoogleConsent(state)
    setVisible(false)
  }

  const handleReject = () => {
    const state: ConsentState = {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    }
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(state))
    } catch {
      // storage unavailable – consent will be re-requested next visit
    }
    updateGoogleConsent(state)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Consentement aux cookies"
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg p-4 md:p-6"
    >
      <div className="max-w-4xl mx-auto flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-gray-700">
          <p className="font-semibold text-gray-900 mb-1">🍪 Nous utilisons des cookies</p>
          <p>
            Ce site utilise des cookies publicitaires pour financer le service gratuitement.
            En cliquant sur <strong>Autoriser</strong>, vous acceptez l&apos;utilisation de cookies
            personnalisés. Vous pouvez aussi <strong>Refuser</strong> pour n&apos;afficher que des
            publicités non personnalisées.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleReject}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Refuser
          </button>
          <button
            onClick={handleAccept}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-medium"
          >
            Autoriser
          </button>
        </div>
      </div>
    </div>
  )
}
