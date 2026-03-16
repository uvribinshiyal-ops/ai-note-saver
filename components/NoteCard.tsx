'use client'

import { useState } from 'react'
import { Note } from '@/lib/types'
import { Edit2, Trash2, Copy, Clock, Star, Sparkles, ChevronUp, Loader2, Pin } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

interface NoteCardProps {
  note: Note
  onEdit: (note: Note) => void
  onDelete: (id: string) => void
  onCopy: (note: Note) => void
  onToggleFavourite: (id: string) => void
  onTogglePin: (id: string) => void
}

function formatDate(dateStr: string) {
  try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }) } catch { return dateStr }
}
function truncate(text: string, len: number) { return text.length <= len ? text : text.slice(0, len) + '…' }

export default function NoteCard({ note, onEdit, onDelete, onCopy, onToggleFavourite, onTogglePin }: NoteCardProps) {
  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false)
  const [showSummary, setShowSummary] = useState(false)

  const wordCount = note.content.split(/\s+/).filter(Boolean).length
  const charCount = note.content.length

  const handleSummarize = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!note.content.trim()) { toast.error('Note has no content to summarize'); return }
    if (showSummary && summary) { setShowSummary(false); return }
    setSummarizing(true); setShowSummary(true)
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: note.title, content: note.content }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Summarization failed')
      setSummary(data.summary)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to summarize')
      setShowSummary(false)
    } finally { setSummarizing(false) }
  }

  return (
    <div className="note-card group relative flex flex-col overflow-hidden h-full">
      {/* Top accent bar */}
      <div className="h-0.5 w-0 group-hover:w-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-500" />

      {/* Pin badge */}
      {note.is_pinned && (
        <div className="absolute top-2.5 left-3.5 z-10">
          <Pin className="w-3 h-3 text-brand-500 fill-brand-500" />
        </div>
      )}

      {/* Top-right buttons */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 z-10" onClick={(e) => e.stopPropagation()}>
        {/* Pin */}
        <button onClick={() => onTogglePin(note.id)}
          className={`p-1.5 rounded-lg transition-all ${
            note.is_pinned
              ? 'text-brand-500 bg-brand-50 dark:bg-brand-900/20'
              : 'text-slate-300 dark:text-slate-700 opacity-0 group-hover:opacity-100 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20'
          }`}
          title={note.is_pinned ? 'Unpin' : 'Pin note'}>
          <Pin className={`w-3.5 h-3.5 ${note.is_pinned ? 'fill-brand-500' : ''}`} />
        </button>
        {/* Star */}
        <button onClick={() => onToggleFavourite(note.id)}
          className={`p-1.5 rounded-lg transition-all ${
            note.is_favourite
              ? 'text-amber-400 bg-amber-50 dark:bg-amber-900/20'
              : 'text-slate-300 dark:text-slate-700 opacity-0 group-hover:opacity-100 hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20'
          }`}
          title={note.is_favourite ? 'Remove from favourites' : 'Add to favourites'}>
          <Star className={`w-3.5 h-3.5 ${note.is_favourite ? 'fill-amber-400' : ''}`} />
        </button>
      </div>

      <div className={`flex flex-col flex-1 p-5 ${note.is_pinned ? 'pl-7' : ''} pr-16`}>
        {/* Title */}
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2 line-clamp-1 tracking-tight">
          {note.title || <span className="italic font-normal text-slate-400">Untitled</span>}
        </h3>

        {/* Content */}
        <p className="text-xs text-slate-500 dark:text-slate-400 flex-1 line-clamp-4 leading-relaxed whitespace-pre-wrap break-words">
          {truncate(note.content, 220) || <span className="italic text-slate-300 dark:text-slate-600">No content…</span>}
        </p>

        {/* AI Summary */}
        {showSummary && (
          <div className="mt-3 p-3 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/30">
            <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI Summary
            </p>
            {summarizing
              ? <div className="flex items-center gap-2 text-xs text-brand-400"><Loader2 className="w-3 h-3 animate-spin" />Summarizing…</div>
              : <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{summary}</p>
            }
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 dark:border-[#1e1b4b]/60">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-600">
              <Clock className="w-3 h-3" />
              <span>{formatDate(note.updated_at)}</span>
            </div>
            {wordCount > 0 && (
              <span className="text-xs text-slate-300 dark:text-slate-700 border-l border-slate-200 dark:border-slate-700 pl-2">
                {wordCount}w
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200" onClick={(e) => e.stopPropagation()}>
            <ActionBtn onClick={handleSummarize} disabled={summarizing} title="AI Summarize">
              {summarizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : showSummary && summary ? <ChevronUp className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            </ActionBtn>
            <ActionBtn onClick={() => onCopy(note)} title="Copy"><Copy className="w-3.5 h-3.5" /></ActionBtn>
            <ActionBtn onClick={() => onEdit(note)} title="Edit" color="blue"><Edit2 className="w-3.5 h-3.5" /></ActionBtn>
            <ActionBtn onClick={() => onDelete(note.id)} title="Delete" color="red"><Trash2 className="w-3.5 h-3.5" /></ActionBtn>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActionBtn({ children, onClick, disabled, title, color }: {
  children: React.ReactNode; onClick: (e: React.MouseEvent) => void
  disabled?: boolean; title?: string; color?: 'blue' | 'red'
}) {
  const colors = { blue: 'hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20', red: 'hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' }
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      className={`p-1.5 rounded-lg text-slate-400 transition-all disabled:opacity-40 ${color ? colors[color] : 'hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20'}`}>
      {children}
    </button>
  )
}
