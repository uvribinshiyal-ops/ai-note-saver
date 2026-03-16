import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, title } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'Note content is required to summarize' },
        { status: 400 }
      )
    }

    const groqKey = process.env.GROQ_API_KEY
    if (!groqKey) {
      return NextResponse.json(
        { error: 'AI service not configured — GROQ_API_KEY missing' },
        { status: 503 }
      )
    }

    const prompt = `You are a concise note summarizer. Summarize the following note in 2-4 clear bullet points. Be brief and informative.

Note Title: ${title || 'Untitled'}
Note Content:
${content}

Respond with ONLY the bullet points, no intro text.`

    const groqResponse = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
          temperature: 0.4,
        }),
      }
    )

    if (!groqResponse.ok) {
      const err = await groqResponse.json()
      return NextResponse.json(
        { error: err?.error?.message || 'AI request failed' },
        { status: 502 }
      )
    }

    const data = await groqResponse.json()
    const summary = data.choices?.[0]?.message?.content?.trim()

    if (!summary) {
      return NextResponse.json({ error: 'No summary generated' }, { status: 500 })
    }

    return NextResponse.json({ summary })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
