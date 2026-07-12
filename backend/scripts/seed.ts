import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'gateway-stats.db');
const dir = path.dirname(dbPath);

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);

db.exec(`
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
`);

const insert = db.prepare(`
  INSERT INTO usage_records
    (timestamp, provider, model, input_tokens, output_tokens, cache_hit_tokens, cache_miss_tokens,
     latency_ms, ttft_ms, prefill_speed, decode_speed,
     input_cost, output_cost, cache_hit_cost, total_cost, request_id, stream)
  VALUES
    (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const seedData = [
  {
    timestamp: '2024-07-01T10:00:00Z',
    provider: 'deepseek',
    model: 'deepseek-v4',
    input_tokens: 1500,
    output_tokens: 800,
    cache_hit_tokens: 200,
    cache_miss_tokens: 0,
    latency_ms: 1200,
    ttft_ms: null,
    prefill_speed: null,
    decode_speed: null,
    input_cost: 0.15,
    output_cost: 0.08,
    cache_hit_cost: 0.002,
    total_cost: 0.232,
    request_id: 'req-deepseek-001',
    stream: 0,
  },
  {
    timestamp: '2024-07-01T10:05:00Z',
    provider: 'deepseek',
    model: 'deepseek-v4',
    input_tokens: 2000,
    output_tokens: 1200,
    cache_hit_tokens: 0,
    cache_miss_tokens: 500,
    latency_ms: 1800,
    ttft_ms: 150,
    prefill_speed: 250.5,
    decode_speed: 120.3,
    input_cost: 0.2,
    output_cost: 0.12,
    cache_hit_cost: 0,
    total_cost: 0.32,
    request_id: 'req-deepseek-002',
    stream: 1,
  },
  {
    timestamp: '2024-07-01T11:00:00Z',
    provider: 'openai',
    model: 'gpt-4',
    input_tokens: 500,
    output_tokens: 300,
    cache_hit_tokens: 0,
    cache_miss_tokens: 0,
    latency_ms: 900,
    ttft_ms: null,
    prefill_speed: null,
    decode_speed: null,
    input_cost: 0.1,
    output_cost: 0.06,
    cache_hit_cost: 0,
    total_cost: 0.16,
    request_id: 'req-openai-001',
    stream: 0,
  },
  {
    timestamp: '2024-07-01T11:30:00Z',
    provider: 'openai',
    model: 'gpt-4',
    input_tokens: 800,
    output_tokens: 450,
    cache_hit_tokens: 100,
    cache_miss_tokens: 0,
    latency_ms: 1100,
    ttft_ms: 200,
    prefill_speed: 180.2,
    decode_speed: 95.7,
    input_cost: 0.16,
    output_cost: 0.09,
    cache_hit_cost: 0.001,
    total_cost: 0.251,
    request_id: 'req-openai-002',
    stream: 1,
  },
  {
    timestamp: '2024-07-01T12:00:00Z',
    provider: 'local',
    model: 'llama-3',
    input_tokens: 3000,
    output_tokens: 1500,
    cache_hit_tokens: 0,
    cache_miss_tokens: 0,
    latency_ms: 2500,
    ttft_ms: 300,
    prefill_speed: 350.1,
    decode_speed: 80.4,
    input_cost: 0,
    output_cost: 0,
    cache_hit_cost: 0,
    total_cost: 0,
    request_id: 'req-local-001',
    stream: 1,
  },
  {
    timestamp: '2024-07-02T09:00:00Z',
    provider: 'deepseek',
    model: 'deepseek-v4',
    input_tokens: 1000,
    output_tokens: 600,
    cache_hit_tokens: 300,
    cache_miss_tokens: 100,
    latency_ms: 1000,
    ttft_ms: null,
    prefill_speed: null,
    decode_speed: null,
    input_cost: 0.1,
    output_cost: 0.06,
    cache_hit_cost: 0.003,
    total_cost: 0.163,
    request_id: 'req-deepseek-003',
    stream: 0,
  },
  {
    timestamp: '2024-07-02T10:00:00Z',
    provider: 'local',
    model: 'gemma-4',
    input_tokens: 400,
    output_tokens: 200,
    cache_hit_tokens: 0,
    cache_miss_tokens: 0,
    latency_ms: 600,
    ttft_ms: null,
    prefill_speed: null,
    decode_speed: null,
    input_cost: 0,
    output_cost: 0,
    cache_hit_cost: 0,
    total_cost: 0,
    request_id: 'req-local-002',
    stream: 0,
  },
];

const insertMany = db.transaction(() => {
  for (const row of seedData) {
    insert.run(
      row.timestamp,
      row.provider,
      row.model,
      row.input_tokens,
      row.output_tokens,
      row.cache_hit_tokens,
      row.cache_miss_tokens,
      row.latency_ms,
      row.ttft_ms,
      row.prefill_speed,
      row.decode_speed,
      row.input_cost,
      row.output_cost,
      row.cache_hit_cost,
      row.total_cost,
      row.request_id,
      row.stream,
    );
  }
});

insertMany();

console.log(`Seeded ${seedData.length} records into ${dbPath}`);
db.close();
