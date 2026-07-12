import type { ModelStats, SessionRecord } from './types'

const API_BASE = '/api'

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export function fetchModels(): Promise<ModelStats[]> {
  return fetchJson<ModelStats[]>(`${API_BASE}/models`)
}

export function fetchSessions(): Promise<SessionRecord[]> {
  return fetchJson<SessionRecord[]>(`${API_BASE}/sessions`)
}
