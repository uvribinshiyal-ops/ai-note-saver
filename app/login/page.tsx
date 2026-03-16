'use client'

export const dynamic = 'force-dynamic'

import { BookOpen, Sparkles, FileText, Zap } from 'lucide-react'
import { useState } from 'react'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setLoading(true)
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <div className="min-h-screen app-bg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/8 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-brand-900/5 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-4xl grid lg:grid-cols-2 gap-6">

        {/* ── Left: Hero ──────────────────────── */}
        <div className="hidden lg:flex flex-col justify-between p-10 glass rounded-3xl">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-lg shadow-brand-500/30 animate-glow">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg gradient-text">Notes Saver</span>
          </div>

          {/* Hero text */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-medium">
              <Zap className="w-3 h-3" /> AI-powered workspace
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Think freely,<br/>
              <span className="gradient-text">write faster.</span>
            </h1>
            <p className="text-slate-400 leading-relaxed text-sm max-w-xs">
              Your intelligent note-taking companion with AI summaries, auto-save, and markdown—all in one beautiful workspace.
            </p>

            {/* Feature grid */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { icon: Sparkles, label: 'AI Summaries', desc: 'Instant insights' },
                { icon: FileText, label: 'Markdown', desc: 'Rich formatting' },
                { icon: Zap, label: 'Auto-save', desc: 'Never lose work' },
                { icon: BookOpen, label: 'Organized', desc: 'Pin & favourite' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex gap-2.5 p-3 rounded-xl bg-white/4 border border-white/6 hover:bg-white/6 transition-all">
                  <div className="w-7 h-7 rounded-lg bg-brand-500/15 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-brand-400" />
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{label}</p>
                    <p className="text-slate-500 text-xs">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-slate-600 text-xs italic">"The palest ink is better than the best memory." — Chinese Proverb</p>
        </div>

        {/* ── Right: Auth ──────────────────────── */}
        <div className="flex flex-col items-center justify-center p-8 glass rounded-3xl">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center">
              <BookOpen className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-white gradient-text">Notes Saver</span>
          </div>

          <div className="w-full max-w-sm">
            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-2xl font-bold text-white mb-2">Welcome back</h2>
              <p className="text-slate-400 text-sm">Sign in to your workspace</p>
            </div>

            {/* Google Button */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl font-semibold text-sm text-white bg-white/8 border border-white/12 hover:bg-white/14 hover:border-brand-500/30 transition-all duration-200 disabled:opacity-50 shadow-lg shadow-black/20 group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-brand-400 rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              <span className="group-hover:translate-x-0.5 transition-transform">{loading ? 'Redirecting…' : 'Continue with Google'}</span>
            </button>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-white/8" />
              <span className="text-xs text-slate-600">Secure & Private</span>
              <div className="flex-1 h-px bg-white/8" />
            </div>

            <div className="space-y-2.5">
              {[
                { icon: '🔐', text: 'Your notes are private — Row Level Security enabled' },
                { icon: '⚡', text: 'AI powered by Groq Llama 3.1' },
                { icon: '🌐', text: 'Access from anywhere, anytime' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-xs text-slate-600 px-1">
                  <span>{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
