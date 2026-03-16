import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Notes Saver — Your Personal Note-Taking App',
  description:
    'A beautiful, secure note-taking app with markdown support, dark mode, and Google authentication powered by Supabase.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        {/* Anti-flash script: reads localStorage before first paint */}
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const t = localStorage.getItem('theme');
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const dark = t ? t === 'dark' : prefersDark !== false;
            document.documentElement.classList.toggle('dark', dark);
          } catch(e) { document.documentElement.classList.add('dark'); }
        `}} />
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: 'dark:bg-gray-800 dark:text-white dark:border-gray-700',
            style: {
              borderRadius: '12px',
              padding: '12px 16px',
            },
          }}
        />
      </body>
    </html>
  )
}
