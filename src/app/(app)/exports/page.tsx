import { createClient } from '@/lib/supabase/server'
import ExportsClient from './ExportsClient'

export default async function ExportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return <ExportsClient userId={user!.id} />
}
