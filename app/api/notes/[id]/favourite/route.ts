import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch current state
    const { data: current, error: fetchError } = await supabase
      .from('notes')
      .select('is_favourite')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !current) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    // Toggle
    const { data: updated, error } = await supabase
      .from('notes')
      .update({ is_favourite: !current.is_favourite })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
