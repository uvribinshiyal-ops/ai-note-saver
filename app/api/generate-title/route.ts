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

    const { content } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'Note content is required to generate a title' },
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

    const prompt = `Generate a short, clear, and catchy title for the following note content. 
The title should be:
- Maximum 6 words
- Descriptive and specific
- No quotes, no punctuation at the end
- Just the title text, nothing else

Note content:
${content.slice(0, 1000)}`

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
          max_tokens: 30,
          temperature: 0.7,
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
    const title = data.choices?.[0]?.message?.content
      ?.trim()
      .replace(/^["']|["']$/g, '') // strip surrounding quotes if any
      .replace(/[.!?]$/, '')        // strip trailing punctuation

    if (!title) {
      return NextResponse.json({ error: 'No title generated' }, { status: 500 })
    }

    return NextResponse.json({ title })
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
