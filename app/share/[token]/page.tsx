import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookOpen, Clock, Share2 } from 'lucide-react'
import { Note } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = await createClient()

  const { data: note, error } = await supabase
    .from('notes')
    .select('*')
    .eq('share_token', token)
    .eq('is_public', true)
    .single()

  if (error || !note) redirect('/login')

  return (
    <div className="min-h-screen bg-white dark:bg-[#0d0d14] flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-white/6 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <BookOpen className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-800 dark:text-white">Notes Saver</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8">
          <Share2 className="w-3 h-3" />
          Public note
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 leading-tight">
          {note.title || 'Untitled Note'}
        </h1>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-10">
          <Clock className="w-3.5 h-3.5" />
          Last updated {new Date(note.updated_at).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
          })}
        </div>

        <div className="prose prose-slate dark:prose-invert max-w-none">
          <pre className="whitespace-pre-wrap font-sans text-slate-700 dark:text-slate-300 leading-relaxed text-base bg-transparent border-none p-0 shadow-none">
            {note.content || <span className="italic text-slate-400">This note has no content.</span>}
          </pre>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/6 py-6 text-center">
        <p className="text-xs text-slate-400">
          Shared via{' '}
          <a href="/" className="text-brand-600 dark:text-brand-400 hover:underline font-medium">
            Notes Saver
          </a>
        </p>
      </footer>
    </div>
  )
}
