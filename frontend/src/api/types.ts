export interface ModelStats {
  model: string
  provider: string
  input_tokens: number
  output_tokens: number
  total_tokens: number
  total_cost: number
  request_count: number
}

export interface SessionRecord {
  id: number
  timestamp: string
  provider: string
  model: string
  input_tokens: number
  output_tokens: number
  cache_hit_tokens: number
  cache_miss_tokens: number
  latency_ms: number
  input_cost: number
  output_cost: number
  cache_hit_cost: number
  total_cost: number
  request_id: string
  stream: number
}
