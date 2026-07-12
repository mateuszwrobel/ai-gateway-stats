# Database

## Connection

- **Database:** SQLite file at path from `AI_GATEWAY_DB_PATH` env var (default TBD)
- **Read-only:** yes — we only query, never write

## Schema

The database is managed by the ai-gateway project. This project connects to it read-only.

### Table: `usage_records`

```sql
CREATE TABLE IF NOT EXISTS usage_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    cache_hit_tokens INTEGER NOT NULL DEFAULT 0,
    cache_miss_tokens INTEGER NOT NULL DEFAULT 0,
    latency_ms INTEGER NOT NULL DEFAULT 0,
    ttft_ms INTEGER,
    prefill_speed REAL,
    decode_speed REAL,
    input_cost REAL NOT NULL DEFAULT 0,
    output_cost REAL NOT NULL DEFAULT 0,
    cache_hit_cost REAL NOT NULL DEFAULT 0,
    total_cost REAL NOT NULL DEFAULT 0,
    request_id TEXT NOT NULL DEFAULT '',
    stream INTEGER NOT NULL DEFAULT 0
);
```

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | INTEGER | No | auto | Auto-increment PK |
| `timestamp` | TEXT | No | — | ISO 8601 / RFC3339 timestamp (UTC) |
| `provider` | TEXT | No | — | Provider name (`deepseek`, `opencode`, `local`) |
| `model` | TEXT | No | — | Model name |
| `input_tokens` | INTEGER | No | 0 | Input/prompt tokens |
| `output_tokens` | INTEGER | No | 0 | Output/completion tokens |
| `cache_hit_tokens` | INTEGER | No | 0 | Prompt cache hit tokens |
| `cache_miss_tokens` | INTEGER | No | 0 | Prompt cache miss tokens |
| `latency_ms` | INTEGER | No | 0 | Total request latency (ms) |
| `ttft_ms` | INTEGER | Yes | — | Time-to-first-token (ms, streaming only) |
| `prefill_speed` | REAL | Yes | — | Prefill speed (tokens/s) |
| `decode_speed` | REAL | Yes | — | Decode speed (tokens/s) |
| `input_cost` | REAL | No | 0 | Input token cost ($) |
| `output_cost` | REAL | No | 0 | Output token cost ($) |
| `cache_hit_cost` | REAL | No | 0 | Cache-hit token cost ($) |
| `total_cost` | REAL | No | 0 | Sum of all costs ($) |
| `request_id` | TEXT | No | `''` | Upstream request ID |
| `stream` | INTEGER | No | 0 | `1` = streaming, `0` = non-streaming |

### Notes

- `ttft_ms`, `prefill_speed`, `decode_speed` are only set for streaming requests
- `stream` is integer `0`/`1` (no native SQLite boolean)
- Timestamps are UTC RFC3339 strings
