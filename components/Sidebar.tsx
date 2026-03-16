'use client'

import { useDarkMode } from '@/hooks/useDarkMode'
import { createClient } from '@/lib/supabase/client'
import { BookOpen, Moon, Sun, LogOut, FileText, Star, Pin, Hash } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'

interface SidebarProps {
  user: User
  activeTab: 'all' | 'favourites'
  onTabChange: (tab: 'all' | 'favourites') => void
  noteCount: number
  favouriteCount: number
  pinnedCount: number
  totalWords: number
}

export default function Sidebar({
  user, activeTab, onTabChange, noteCount, favouriteCount, pinnedCount, totalWords
}: SidebarProps) {
  const { isDark, toggle } = useDarkMode()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const navItems = [
    { id: 'all' as const, label: 'All Notes', icon: FileText, count: noteCount },
    { id: 'favourites' as const, label: 'Favourites', icon: Star, count: favouriteCount },
  ]

  const stats = [
    { label: 'Total Notes', value: noteCount, icon: FileText },
    { label: 'Favourites', value: favouriteCount, icon: Star },
    { label: 'Pinned', value: pinnedCount, icon: Pin },
    { label: 'Words written', value: totalWords.toLocaleString(), icon: Hash },
  ]

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-sm tracking-tight">Notes Saver</span>
            <p className="text-slate-500 text-xs">Your workspace</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 py-4 border-b border-white/8">
        <p className="text-slate-600 text-xs font-semibold uppercase tracking-widest px-3 mb-2">Library</p>
        {navItems.map(({ id, label, icon: Icon, count }) => (
          <button key={id} onClick={() => onTabChange(id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl mb-1 text-sm font-medium transition-all group ${
              activeTab === id
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/20'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}>
            <div className="flex items-center gap-2.5">
              <Icon className={`w-4 h-4 ${activeTab === id ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              {label}
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              activeTab === id ? 'bg-brand-500/30 text-brand-300' : 'bg-white/5 text-slate-500'
            }`}>{count}</span>
          </button>
        ))}
      </nav>

      {/* Stats */}
      <div className="px-4 py-4 border-b border-white/8">
        <p className="text-slate-600 text-xs font-semibold uppercase tracking-widest px-1 mb-3">Stats</p>
        <div className="grid grid-cols-2 gap-2">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col gap-1 bg-white/4 rounded-xl p-3">
              <div className="flex items-center gap-1.5">
                <Icon className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-xs">{label}</span>
              </div>
              <span className="text-white font-bold text-lg leading-none">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="flex-1 px-3 pb-4 pt-3 flex flex-col justify-end">
        {/* Dark mode */}
        <button onClick={toggle}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all mb-1">
          {isDark ? <Sun className="w-4 h-4 text-slate-500" /> : <Moon className="w-4 h-4 text-slate-500" />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* User */}
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 mt-2">
          {user.user_metadata?.avatar_url ? (
            <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-8 h-8 rounded-lg ring-2 ring-brand-500/30 shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {(user.email ?? 'U')[0].toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-slate-200 text-xs font-semibold truncate">{user.user_metadata?.full_name ?? 'User'}</p>
            <p className="text-slate-500 text-xs truncate">{user.email}</p>
          </div>
          <button onClick={handleSignOut}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0" title="Sign out">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
