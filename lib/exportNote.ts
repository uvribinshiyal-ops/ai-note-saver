import { Note } from '@/lib/types'

// ── Download helper ─────────────────────────────────
function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function safeFilename(title: string, ext: string) {
  return `${(title || 'untitled').replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'note'}.${ext}`
}

// ── TXT Export ──────────────────────────────────────
export function exportTXT(note: Note) {
  const content = [
    note.title || 'Untitled',
    '='.repeat((note.title || 'Untitled').length),
    '',
    note.content,
    '',
    `Created: ${new Date(note.created_at).toLocaleString()}`,
    `Updated: ${new Date(note.updated_at).toLocaleString()}`,
  ].join('\n')
  downloadFile(safeFilename(note.title, 'txt'), content, 'text/plain')
}

// ── Markdown Export ─────────────────────────────────
export function exportMarkdown(note: Note) {
  const content = [
    `# ${note.title || 'Untitled'}`,
    '',
    note.content,
    '',
    '---',
    `*Created: ${new Date(note.created_at).toLocaleString()}*`,
    `*Updated: ${new Date(note.updated_at).toLocaleString()}*`,
  ].join('\n')
  downloadFile(safeFilename(note.title, 'md'), content, 'text/markdown')
}

// ── PDF Export (print-to-PDF) ───────────────────────
export function exportPDF(note: Note) {
  const win = window.open('', '_blank')
  if (!win) { alert('Please allow pop-ups to export PDF'); return }
  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>${note.title || 'Note'}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 700px; margin: 0 auto; padding: 48px 40px; color: #1e1b4b; line-height: 1.7; }
        h1 { font-size: 2rem; font-weight: 700; margin-bottom: 8px; color: #0f0e1a; }
        .meta { font-size: 0.8rem; color: #6b7280; margin-bottom: 32px; padding-bottom: 16px; border-bottom: 1px solid #e5e7eb; }
        .content { font-size: 1rem; white-space: pre-wrap; word-break: break-word; }
        .content h1,.content h2,.content h3 { font-weight: 600; margin: 1.5rem 0 0.5rem; }
        .content p { margin: 0.75rem 0; }
        .content code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 0.875em; }
        .content pre { background: #f3f4f6; padding: 16px; border-radius: 8px; overflow-x: auto; margin: 1rem 0; }
        .content blockquote { border-left: 3px solid #a855f7; padding-left: 16px; color: #6b7280; margin: 1rem 0; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <h1>${note.title || 'Untitled'}</h1>
      <div class="meta">
        Created ${new Date(note.created_at).toLocaleString()} &nbsp;·&nbsp;
        Last modified ${new Date(note.updated_at).toLocaleString()}
      </div>
      <div class="content">${escapeHtml(note.content)}</div>
      <script>window.onload = () => { window.print(); window.close(); }<\/script>
    </body>
    </html>
  `)
  win.document.close()
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
