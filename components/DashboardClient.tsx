'use client'

import { useState, useMemo } from 'react'
import { useNotes } from '@/hooks/useNotes'
import { Note } from '@/lib/types'
import NoteCard from '@/components/NoteCard'
import NoteModal from '@/components/NoteModal'
import SearchBar from '@/components/SearchBar'
import Sidebar from '@/components/Sidebar'
import {
  Plus, FileText, Loader2, Star, LayoutGrid, List,
  ArrowUpDown, Clock, SortAsc, Pin,
} from 'lucide-react'
import { User } from '@supabase/supabase-js'

type SortKey = 'updated' | 'created' | 'title'
type ViewMode = 'grid' | 'list'

interface DashboardClientProps { user: User }

export default function DashboardClient({ user }: DashboardClientProps) {
  const {
    notes, filteredNotes, searchQuery, setSearchQuery,
    filterFavourites, setFilterFavourites, loading, saving,
    createNote, updateNote, deleteNote, toggleFavourite, togglePin, updateNoteInList, autoSave, copyNote,
  } = useNotes()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('updated')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [showSort, setShowSort] = useState(false)

  const openCreate = () => { setEditingNote(null); setModalOpen(true) }
  const openEdit = (note: Note) => { setEditingNote(note); setModalOpen(true) }

  const handleSave = async (data: { title: string; content: string }) =>
    editingNote ? updateNote(editingNote.id, data) : createNote(data)

  const handleDelete = async (id: string) => {
    if (confirm('Delete this note? This action cannot be undone.')) await deleteNote(id)
  }

  // Sort notes — pinned always first
  const sortedNotes = useMemo(() => {
    const pinned = filteredNotes.filter((n) => n.is_pinned)
    const rest = filteredNotes.filter((n) => !n.is_pinned)

    const sorter = (a: Note, b: Note) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title)
      if (sortKey === 'created') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    }
    return [...pinned.sort(sorter), ...rest.sort(sorter)]
  }, [filteredNotes, sortKey])

  const favouriteCount = notes.filter((n) => n.is_favourite).length
  const pinnedCount = notes.filter((n) => n.is_pinned).length
  const totalWords = notes.reduce((acc, n) => acc + (n.content.split(/\s+/).filter(Boolean).length), 0)
  const activeTab = filterFavourites ? 'favourites' : 'all'

  const sortLabels: Record<SortKey, string> = {
    updated: 'Last modified',
    created: 'Date created',
    title: 'Title A–Z',
  }

  return (
    <div className="flex min-h-screen app-bg">
      <Sidebar
        user={user}
        activeTab={activeTab}
        onTabChange={(tab) => setFilterFavourites(tab === 'favourites')}
        noteCount={notes.length}
        favouriteCount={favouriteCount}
        pinnedCount={pinnedCount}
        totalWords={totalWords}
      />

      <div className="main-content flex-1">
        {/* ── Top bar ─────────────────────────────── */}
        <div className="sticky top-0 z-30 glass border-b border-white/6 px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white">
                {filterFavourites ? '⭐ Favourites' : 'All Notes'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {sortedNotes.length} {sortedNotes.length === 1 ? 'note' : 'notes'}
                {searchQuery ? ` for "${searchQuery}"` : ''}
                {pinnedCount > 0 && !filterFavourites ? ` · ${pinnedCount} pinned` : ''}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />

              {/* Sort dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSort(!showSort)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 text-xs font-medium hover:bg-white/8 transition-all"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:block">{sortLabels[sortKey]}</span>
                </button>
                {showSort && (
                  <div className="absolute right-0 top-10 w-44 glass rounded-xl shadow-2xl shadow-black/40 z-50 py-1 overflow-hidden">
                    {(Object.entries(sortLabels) as [SortKey, string][]).map(([key, label]) => (
                      <button key={key} onClick={() => { setSortKey(key); setShowSort(false) }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium transition-all ${
                          sortKey === key ? 'text-brand-600 bg-brand-50 dark:bg-brand-950/30' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1a1730]'
                        }`}>
                        {key === 'title' ? <SortAsc className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {label}
                        {sortKey === key && <span className="ml-auto text-brand-500">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* View toggle */}
              <div className="flex items-center rounded-xl border border-white/10 bg-white/5 p-1">
                {(['grid', 'list'] as ViewMode[]).map((v) => (
                  <button key={v} onClick={() => setViewMode(v)}
                    className={`p-1.5 rounded-lg transition-all ${viewMode === v ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>
                    {v === 'grid' ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>

              <button onClick={openCreate}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-brand-600/20 hover:scale-105 active:scale-95 transition-all">
                <Plus className="w-4 h-4" />
                <span>New Note</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Content ───────────────────────────────── */}
        <div className="px-8 py-6" onClick={() => showSort && setShowSort(false)}>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <Loader2 className="w-7 h-7 text-brand-500 animate-spin" />
              <p className="text-slate-400 text-sm">Loading your notes…</p>
            </div>
          ) : sortedNotes.length === 0 ? (
            <EmptyState
              hasFavouriteFilter={filterFavourites} hasSearch={!!searchQuery}
              searchQuery={searchQuery} onClearSearch={() => setSearchQuery('')}
              onClearFilter={() => setFilterFavourites(false)} onCreate={openCreate}
            />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedNotes.map((note, i) => (
                <div key={note.id} className="animate-fade-up cursor-pointer"
                  style={{ animationDelay: `${i * 30}ms` }} onClick={() => openEdit(note)}>
                  <NoteCard note={note} onEdit={openEdit} onDelete={handleDelete}
                    onCopy={copyNote} onToggleFavourite={toggleFavourite} onTogglePin={togglePin} />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {sortedNotes.map((note, i) => (
                <div key={note.id} className="animate-fade-up cursor-pointer"
                  style={{ animationDelay: `${i * 20}ms` }} onClick={() => openEdit(note)}>
                  <NoteListRow note={note} onEdit={openEdit} onDelete={handleDelete}
                    onCopy={copyNote} onToggleFavourite={toggleFavourite} onTogglePin={togglePin} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button onClick={openCreate}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-brand-600 text-white shadow-xl shadow-brand-600/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50">
        <Plus className="w-6 h-6" />
      </button>

      <NoteModal isOpen={modalOpen} note={editingNote} saving={saving}
        onClose={() => setModalOpen(false)} onSave={handleSave} onAutoSave={autoSave}
        onNoteUpdate={updateNoteInList} />
    </div>
  )
}

// ── List Row ──────────────────────────────────────
function NoteListRow({ note, onEdit, onDelete, onCopy, onToggleFavourite, onTogglePin }: {
  note: Note; onEdit: (note: Note) => void; onDelete: (id: string) => void
  onCopy: (note: Note) => void; onToggleFavourite: (id: string) => void; onTogglePin: (id: string) => void
}) {
  const wordCount = note.content.split(/\s+/).filter(Boolean).length
  return (
    <div className="note-card group flex items-center gap-4 px-5 py-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          {note.is_pinned && <Pin className="w-3 h-3 text-brand-500 fill-brand-500 shrink-0" />}
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {note.title || <span className="italic font-normal text-slate-400">Untitled</span>}
          </h3>
          {note.is_favourite && <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />}
        </div>
        <p className="text-xs text-slate-400 truncate">{note.content || 'No content…'}</p>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-xs text-slate-300 dark:text-slate-600">{wordCount}w</span>
        <span className="text-xs text-slate-400 hidden md:block">
          {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all" onClick={(e) => e.stopPropagation()}>
          <ActionButton onClick={() => onTogglePin(note.id)} title={note.is_pinned ? 'Unpin' : 'Pin'}>
            <Pin className={`w-3.5 h-3.5 ${note.is_pinned ? 'fill-brand-500 text-brand-500' : ''}`} />
          </ActionButton>
          <ActionButton onClick={() => onToggleFavourite(note.id)} title="Favourite">
            <Star className={`w-3.5 h-3.5 ${note.is_favourite ? 'fill-amber-400 text-amber-400' : ''}`} />
          </ActionButton>
          <ActionButton onClick={() => onCopy(note)} title="Copy"><FileText className="w-3.5 h-3.5" /></ActionButton>
          <ActionButton onClick={() => onDelete(note.id)} title="Delete" color="red">
            <span className="text-xs">✕</span>
          </ActionButton>
        </div>
      </div>
    </div>
  )
}

function ActionButton({ children, onClick, title, color }: {
  children: React.ReactNode; onClick: () => void; title?: string; color?: 'red'
}) {
  return (
    <button onClick={onClick} title={title}
      className={`p-1.5 rounded-lg text-slate-400 transition-all ${color === 'red' ? 'hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20'}`}>
      {children}
    </button>
  )
}

function EmptyState({ hasFavouriteFilter, hasSearch, searchQuery, onClearSearch, onClearFilter, onCreate }: {
  hasFavouriteFilter: boolean; hasSearch: boolean; searchQuery: string
  onClearSearch: () => void; onClearFilter: () => void; onCreate: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/30 flex items-center justify-center mb-4">
        {hasFavouriteFilter ? <Star className="w-8 h-8 text-amber-400" /> : <FileText className="w-8 h-8 text-brand-400" />}
      </div>
      {hasFavouriteFilter ? (
        <><h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">No favourite notes</h3>
          <p className="text-slate-400 text-sm mb-4">Star any note to see it here</p>
          <button onClick={onClearFilter} className="text-brand-600 text-sm font-medium hover:underline">View all notes</button></>
      ) : hasSearch ? (
        <><h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">No results for "{searchQuery}"</h3>
          <p className="text-slate-400 text-sm mb-4">Try different keywords</p>
          <button onClick={onClearSearch} className="text-brand-600 text-sm font-medium hover:underline">Clear search</button></>
      ) : (
        <><h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">No notes yet</h3>
          <p className="text-slate-400 text-sm mb-5">Create your first note to get started</p>
          <button onClick={onCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-brand-600/20 hover:scale-105 transition-all">
            <Plus className="w-4 h-4" /> Create your first note
          </button></>
      )}
    </div>
  )
}
