import { getStore } from '@netlify/blobs'
import type { Context, Config } from '@netlify/functions'

// משפט שאבא היה אומר. נשמר כ"ממתין" ומופיע באתר רק אחרי אישור המשפחה.

function newId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
}

function sanitize(str: unknown, max = 500): string {
  if (typeof str !== 'string') return ''
  return str.slice(0, max).trim()
}

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  let payload: any
  try {
    payload = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const text = sanitize(payload?.text, 500)
  const meaning = sanitize(payload?.meaning, 1000)
  const submitter = sanitize(payload?.submitter, 100)

  if (!text) {
    return Response.json({ error: 'נדרש המשפט עצמו' }, { status: 400 })
  }

  const id = newId()
  const submissions = getStore('submissions')

  const record: Record<string, any> = {
    id,
    type: 'saying' as const,
    text,
    submittedAt: new Date().toISOString(),
  }
  if (meaning) record.meaning = meaning
  if (submitter) record.submitter = submitter

  await submissions.setJSON(`pending/saying/${id}.json`, record)

  return Response.json({ ok: true, id })
}

export const config: Config = {
  path: '/api/submit-saying',
  method: 'POST',
}
