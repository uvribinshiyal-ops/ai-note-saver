'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Note, NoteFormData } from '@/lib/types'
import toast from 'react-hot-toast'

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterFavourites, setFilterFavourites] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/notes')
      if (!res.ok) throw new Error('Failed to fetch notes')
      const data: Note[] = await res.json()
      setNotes(data)
    } catch {
      toast.error('Failed to load notes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  useEffect(() => {
    let result = notes
    if (filterFavourites) result = result.filter((n) => n.is_favourite)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
      )
    }
    setFilteredNotes(result)
  }, [notes, searchQuery, filterFavourites])

  const createNote = useCallback(async (data: NoteFormData) => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      })
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || 'Failed to create') }
      const newNote: Note = await res.json()
      setNotes((prev) => [newNote, ...prev])
      toast.success('Note created!')
      return newNote
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create note')
      return null
    }
  }, [])

  const updateNote = useCallback(async (id: string, data: NoteFormData) => {
    try {
      setSaving(true)
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      })
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || 'Failed to update') }
      const updated: Note = await res.json()
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)))
      return updated
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update note')
      return null
    } finally { setSaving(false) }
  }, [])

  const deleteNote = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete note')
      setNotes((prev) => prev.filter((n) => n.id !== id))
      toast.success('Note deleted')
    } catch { toast.error('Failed to delete note') }
  }, [])

  const toggleFavourite = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}/favourite`, { method: 'PATCH' })
      if (!res.ok) throw new Error('Failed to update favourite')
      const updated: Note = await res.json()
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)))
      toast.success(updated.is_favourite ? '⭐ Added to favourites' : 'Removed from favourites')
    } catch { toast.error('Failed to update favourite') }
  }, [])

  const togglePin = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}/pin`, { method: 'PATCH' })
      if (!res.ok) throw new Error('Failed to update pin')
      const updated: Note = await res.json()
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)))
      toast.success(updated.is_pinned ? '📌 Note pinned' : 'Note unpinned')
    } catch { toast.error('Failed to update pin') }
  }, [])

  const updateNoteInList = useCallback((updated: Note) => {
    setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
  }, [])

  const autoSave = useCallback((id: string, data: NoteFormData) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => updateNote(id, data), 1500)
  }, [updateNote])

  const copyNote = useCallback((note: Note) => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`)
    toast.success('Copied to clipboard!')
  }, [])

  return {
    notes, filteredNotes, searchQuery, setSearchQuery,
    filterFavourites, setFilterFavourites, loading, saving,
    fetchNotes, createNote, updateNote, deleteNote,
    toggleFavourite, togglePin, updateNoteInList, autoSave, copyNote,
  }
}
