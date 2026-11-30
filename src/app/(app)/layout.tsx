import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AppNav from '@/components/AppNav'
import AdBanner from '@/components/AdBanner'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const adSlotTop = process.env.NEXT_PUBLIC_AD_SLOT_TOP ?? ''
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppNav user={user} />
      {/* Horizontal banner ad below the navigation bar */}
      <div className="max-w-7xl mx-auto px-4 pt-3">
        <AdBanner
          adSlot={adSlotTop}
          adFormat="horizontal"
          fullWidthResponsive
          className="w-full"
        />
      </div>
      <main className="max-w-7xl mx-auto px-4 py-6 pb-20 md:pb-6">
        {children}
      </main>
    </div>
  )
}
