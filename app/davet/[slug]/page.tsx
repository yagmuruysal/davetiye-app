import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import InvitationView from './invitation-view'

export default async function DavetPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (!event) {
    notFound()
  }

  const { data: loveStory } = await supabase
    .from('love_story_items')
    .select('*')
    .eq('event_id', event.id)
    .order('sort_order', { ascending: true })

  return <InvitationView event={event} loveStory={loveStory || []} />
}
