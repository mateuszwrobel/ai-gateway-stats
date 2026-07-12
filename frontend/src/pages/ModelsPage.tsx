import { useEffect, useState } from 'react'
import { fetchModels } from '../api/client'
import type { ModelStats } from '../api/types'

function formatCost(cost: number): string {
  return `$${cost.toFixed(4)}`
}

function formatTokens(tokens: number): string {
  return tokens.toLocaleString()
}

export default function ModelsPage() {
  const [models, setModels] = useState<ModelStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchModels()
      .then(setModels)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading models...</p>
  if (error) return <p className="error">Error: {error}</p>

  return (
    <div>
      <h2>Models</h2>
      <table>
        <thead>
          <tr>
            <th>Model</th>
            <th>Provider</th>
            <th>Requests</th>
            <th>Input Tokens</th>
            <th>Output Tokens</th>
            <th>Total Tokens</th>
            <th>Total Cost</th>
          </tr>
        </thead>
        <tbody>
          {models.map((m) => (
            <tr key={m.model}>
              <td>{m.model}</td>
              <td>{m.provider}</td>
              <td className="num">{m.request_count.toLocaleString()}</td>
              <td className="num">{formatTokens(m.input_tokens)}</td>
              <td className="num">{formatTokens(m.output_tokens)}</td>
              <td className="num">{formatTokens(m.total_tokens)}</td>
              <td className="num">{formatCost(m.total_cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {models.length === 0 && <p>No data available.</p>}
    </div>
  )
}
