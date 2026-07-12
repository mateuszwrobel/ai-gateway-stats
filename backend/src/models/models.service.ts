import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

export interface ModelStats {
  model: string;
  provider: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  total_cost: number;
  request_count: number;
}

@Injectable()
export class ModelsService {
  constructor(private readonly db: DatabaseService) {}

  findAll(): ModelStats[] {
    return this.db.all<ModelStats>(`
      SELECT
        model,
        MAX(provider) as provider,
        SUM(input_tokens) as input_tokens,
        SUM(output_tokens) as output_tokens,
        SUM(input_tokens + output_tokens) as total_tokens,
        SUM(total_cost) as total_cost,
        COUNT(*) as request_count
      FROM usage_records
      GROUP BY model
      ORDER BY model
    `);
  }
}
