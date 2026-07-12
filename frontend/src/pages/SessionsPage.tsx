import { useEffect, useState } from 'react'
import { fetchSessions } from '../api/client'
import type { SessionRecord } from '../api/types'

function formatCost(cost: number): string {
  return `$${cost.toFixed(4)}`
}

function formatTokens(tokens: number): string {
  return tokens.toLocaleString()
}

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleString()
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSessions()
      .then(setSessions)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading sessions...</p>
  if (error) return <p className="error">Error: {error}</p>

  return (
    <div>
      <h2>Sessions</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Timestamp</th>
            <th>Provider</th>
            <th>Model</th>
            <th>Input Tokens</th>
            <th>Output Tokens</th>
            <th>Total Cost</th>
            <th>Latency (ms)</th>
            <th>Request ID</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id}>
              <td className="num">{s.id}</td>
              <td>{formatTimestamp(s.timestamp)}</td>
              <td>{s.provider}</td>
              <td>{s.model}</td>
              <td className="num">{formatTokens(s.input_tokens)}</td>
              <td className="num">{formatTokens(s.output_tokens)}</td>
              <td className="num">{formatCost(s.total_cost)}</td>
              <td className="num">{s.latency_ms.toLocaleString()}</td>
              <td className="req-id">{s.request_id || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {sessions.length === 0 && <p>No data available.</p>}
    </div>
  )
}
