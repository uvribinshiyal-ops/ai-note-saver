'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Note, NoteFormData } from '@/lib/types'
import MarkdownPreview from './MarkdownPreview'
import ExportShareMenu from './ExportShareMenu'
import {
  X, Save, Eye, EyeOff, Loader2,
  Sparkles, ChevronDown, ChevronUp, Wand2,
} from 'lucide-react'
import toast from 'react-hot-toast'

interface NoteModalProps {
  isOpen: boolean
  note?: Note | null
  saving: boolean
  onClose: () => void
  onSave: (data: NoteFormData) => Promise<Note | null>
  onAutoSave: (id: string, data: NoteFormData) => void
  onNoteUpdate?: (updated: Note) => void
}

export default function NoteModal({
  isOpen, note, saving, onClose, onSave, onAutoSave, onNoteUpdate,
}: NoteModalProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [preview, setPreview] = useState(false)
  const [autoSaved, setAutoSaved] = useState(false)

  // AI summary state
  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false)
  const [showSummary, setShowSummary] = useState(false)

  // AI title state
  const [generatingTitle, setGeneratingTitle] = useState(false)

  const isEditing = !!note
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTitle(note?.title ?? '')
      setContent(note?.content ?? '')
      setPreview(false)
      setAutoSaved(false)
      setSummary('')
      setShowSummary(false)
    }
  }, [isOpen, note])

  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = `${ta.scrollHeight}px`
    }
  }, [content])

  const handleAutoSaveChange = useCallback(
    (field: 'title' | 'content', value: string) => {
      const newTitle = field === 'title' ? value : title
      const newContent = field === 'content' ? value : content
      if (field === 'title') setTitle(value)
      else setContent(value)
      if (isEditing && note) {
        setAutoSaved(false)
        onAutoSave(note.id, { title: newTitle, content: newContent })
        setTimeout(() => setAutoSaved(true), 1600)
      }
    },
    [title, content, isEditing, note, onAutoSave]
  )

  const handleSave = async () => {
    const result = await onSave({ title, content })
    if (result) onClose()
  }

  // ── AI Summarizer ───────────────────────────────
  const handleSummarize = async () => {
    if (!content.trim()) { toast.error('Write some content first!'); return }
    setSummarizing(true)
    setSummary('')
    setShowSummary(true)
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Summarization failed')
      setSummary(data.summary)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to summarize')
      setShowSummary(false)
    } finally {
      setSummarizing(false)
    }
  }

  // ── AI Title Generator ──────────────────────────
  const handleGenerateTitle = async () => {
    const source = content.trim() || title.trim()
    if (!source) { toast.error('Write a title or some content first!'); return }
    setGeneratingTitle(true)
    try {
      const res = await fetch('/api/generate-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: source }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Title generation failed')
      setTitle(data.title)
      // Trigger auto-save with new title if editing
      if (isEditing && note) {
        onAutoSave(note.id, { title: data.title, content })
        setTimeout(() => setAutoSaved(true), 1600)
      }
      toast.success('Title generated!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate title')
    } finally {
      setGeneratingTitle(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave() }
    if (e.key === 'Escape') onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-20" onKeyDown={handleKeyDown}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-3xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl shadow-black/20 border border-gray-200/70 dark:border-gray-700/50 flex flex-col max-h-[85vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700/50">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Note' : 'New Note'}
          </h2>
          <div className="flex items-center gap-2">
            {isEditing && (
              <span className={`text-xs transition-all ${saving ? 'text-amber-500' : autoSaved ? 'text-emerald-500' : 'text-gray-400'}`}>
                {saving ? '⟳ Saving…' : autoSaved ? '✓ Auto-saved' : ''}
              </span>
            )}
            <button onClick={() => setPreview(!preview)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              {preview ? <><EyeOff className="w-3.5 h-3.5" /> Edit</> : <><Eye className="w-3.5 h-3.5" /> Preview</>}
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">

          {/* Title row with AI Generate button */}
          <div className="flex items-center gap-2 group/title">
            <input
              type="text"
              placeholder="Note title…"
              value={title}
              onChange={(e) => handleAutoSaveChange('title', e.target.value)}
              className="flex-1 text-xl font-semibold bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600"
            />
            {/* AI Generate Title button */}
            <button
              onClick={handleGenerateTitle}
              disabled={generatingTitle}
              title="Generate title from content with AI"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700/50 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              {generatingTitle
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <Wand2 className="w-3.5 h-3.5" />}
              {generatingTitle ? 'Generating…' : 'AI Title'}
            </button>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-700/50" />

          {/* Content / Preview */}
          {preview ? (
            <MarkdownPreview content={content} />
          ) : (
            <textarea
              ref={textareaRef}
              placeholder="Start writing… (Markdown supported)"
              value={content}
              onChange={(e) => handleAutoSaveChange('content', e.target.value)}
              className="w-full min-h-[180px] bg-transparent border-none outline-none resize-none text-sm text-gray-700 dark:text-gray-300 placeholder-gray-300 dark:placeholder-gray-600 leading-relaxed font-mono"
            />
          )}

          {/* AI Summary Panel */}
          {showSummary && (
            <div className="rounded-xl border border-violet-200 dark:border-violet-800/50 bg-violet-50 dark:bg-violet-950/30 overflow-hidden">
              <button onClick={() => setShowSummary(!showSummary)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100/50 dark:hover:bg-violet-900/20 transition-all">
                <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />AI Summary</span>
                {showSummary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <div className="px-4 pb-4">
                {summarizing
                  ? <div className="flex items-center gap-2 text-sm text-violet-500"><Loader2 className="w-4 h-4 animate-spin" /><span>Summarizing…</span></div>
                  : <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{summary}</div>
                }
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700/50">
          <p className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">
            {isEditing ? 'Ctrl+S to save • Esc to close' : 'Ctrl+S to save'}
          </p>
          <div className="flex items-center gap-2">
            {/* Export & Share — only for saved notes */}
            {isEditing && note && (
              <ExportShareMenu note={note} onNoteUpdate={onNoteUpdate} />
            )}
            {/* AI Summarize */}
            <button onClick={handleSummarize} disabled={summarizing || !content.trim()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-700 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Summarize with AI">
              {summarizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {summarizing ? 'Summarizing…' : 'AI Summary'}
            </button>

            <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20 transition-all disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEditing ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
