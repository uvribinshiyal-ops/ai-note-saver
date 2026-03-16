'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Download, Share2, FileText, File, FileCode,
  Link, Check, Loader2, X, ChevronDown
} from 'lucide-react'
import { Note } from '@/lib/types'
import { exportTXT, exportMarkdown, exportPDF } from '@/lib/exportNote'
import toast from 'react-hot-toast'

interface ExportShareMenuProps {
  note: Note
  onNoteUpdate?: (updated: Note) => void
}

export default function ExportShareMenu({ note, onNoteUpdate }: ExportShareMenuProps) {
  const [open, setOpen] = useState(false)
  const [sharingLoading, setSharingLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const shareUrl = note.share_token
    ? `${window.location.origin}/share/${note.share_token}`
    : null

  const handleCopyLink = async () => {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Link copied!')
  }

  const handleGenerateLink = async () => {
    setSharingLoading(true)
    try {
      const res = await fetch(`/api/notes/${note.id}/share`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to generate share link')
      const data = await res.json()
      onNoteUpdate?.(data.note)
      toast.success('Share link created!')
    } catch {
      toast.error('Failed to create share link')
    } finally { setSharingLoading(false) }
  }

  const handleRevokeLink = async () => {
    setSharingLoading(true)
    try {
      const res = await fetch(`/api/notes/${note.id}/share`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to revoke link')
      onNoteUpdate?.({ ...note, share_token: null, is_public: false })
      toast.success('Share link revoked')
    } catch {
      toast.error('Failed to revoke link')
    } finally { setSharingLoading(false) }
  }

  const exportActions = [
    { label: 'Export as PDF', icon: File, action: () => exportPDF(note) },
    { label: 'Export as TXT', icon: FileText, action: () => exportTXT(note) },
    { label: 'Export as Markdown', icon: FileCode, action: () => exportMarkdown(note) },
  ]

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/8 transition-all"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export / Share</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute bottom-10 left-0 w-64 rounded-2xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#13111f] shadow-2xl shadow-black/20 z-50 overflow-hidden py-1.5">

          {/* Export section */}
          <div className="px-3 py-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-600 uppercase tracking-wider mb-1">
              Export
            </p>
            {exportActions.map(({ label, icon: Icon, action }) => (
              <button
                key={label}
                onClick={() => { action(); setOpen(false) }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-all text-left"
              >
                <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                {label}
              </button>
            ))}
          </div>

          <div className="my-1.5 border-t border-slate-100 dark:border-white/5" />

          {/* Share section */}
          <div className="px-3 py-1.5">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-600 uppercase tracking-wider mb-1">
              Share
            </p>
            {shareUrl ? (
              <>
                {/* Share link display */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-800/30 mb-1.5">
                  <Link className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span className="text-xs text-brand-600 dark:text-brand-300 truncate flex-1 font-mono">
                    {shareUrl.replace('https://', '').replace('http://', '')}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-all"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Link className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  <button
                    onClick={handleRevokeLink}
                    disabled={sharingLoading}
                    className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-red-500 border border-red-200 dark:border-red-800/30 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all disabled:opacity-50"
                  >
                    {sharingLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                    Revoke
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={handleGenerateLink}
                disabled={sharingLoading}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-all disabled:opacity-50"
              >
                {sharingLoading
                  ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  : <Share2 className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
                Generate share link
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
