import { createClient } from '@/lib/supabase/server'
import SmsImportClient from './SmsImportClient'

export default async function SmsImportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user!.id)
    .order('name')

  return <SmsImportClient categories={categories || []} userId={user!.id} />
}
