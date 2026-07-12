import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface SessionRecord {
  id: number;
  timestamp: string;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_hit_tokens: number;
  cache_miss_tokens: number;
  latency_ms: number;
  input_cost: number;
  output_cost: number;
  cache_hit_cost: number;
  total_cost: number;
  request_id: string;
  stream: number;
}

@Injectable()
export class SessionsService {
  constructor(private readonly db: DatabaseService) {}

  findAll(): SessionRecord[] {
    return this.db.all<SessionRecord>(`
      SELECT
        id,
        timestamp,
        provider,
        model,
        input_tokens,
        output_tokens,
        cache_hit_tokens,
        cache_miss_tokens,
        latency_ms,
        input_cost,
        output_cost,
        cache_hit_cost,
        total_cost,
        request_id,
        stream
      FROM usage_records
      ORDER BY timestamp DESC
    `);
  }
}
