import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseService } from '../src/database/database.service';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('ModelsController (e2e)', () => {
  let app: INestApplication;
  let dbPath: string;

  beforeAll(async () => {
    dbPath = path.join(os.tmpdir(), `test-models-${Date.now()}.db`);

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
        input_cost REAL NOT NULL DEFAULT 0,
        output_cost REAL NOT NULL DEFAULT 0,
        cache_hit_cost REAL NOT NULL DEFAULT 0,
        total_cost REAL NOT NULL DEFAULT 0,
        request_id TEXT NOT NULL DEFAULT '',
        stream INTEGER NOT NULL DEFAULT 0
      );
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost)
      VALUES ('2024-01-01T00:00:00Z', 'deepseek', 'deepseek-v4', 100, 50, 0.01, 0.02, 0.03);
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost)
      VALUES ('2024-01-01T01:00:00Z', 'deepseek', 'deepseek-v4', 200, 100, 0.02, 0.04, 0.06);
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost)
      VALUES ('2024-01-01T02:00:00Z', 'openai', 'gpt-4', 50, 25, 0.005, 0.01, 0.015);
    `);
    db.close();

    process.env.DB_PATH = dbPath;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useFactory({
        factory: () => new DatabaseService(dbPath, { readonly: false }),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
  });

  it('GET /models returns aggregated model stats', async () => {
    const response = await request(app.getHttpServer()).get('/models').expect(200);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBe(2);

    const deepseekV4 = response.body.find((m: any) => m.model === 'deepseek-v4');
    expect(deepseekV4).toBeDefined();
    expect(deepseekV4.provider).toBe('deepseek');
    expect(deepseekV4.input_tokens).toBe(300); // 100 + 200
    expect(deepseekV4.output_tokens).toBe(150); // 50 + 100
    expect(deepseekV4.total_tokens).toBe(450); // 300 + 150
    expect(deepseekV4.total_cost).toBeCloseTo(0.09); // 0.03 + 0.06
    expect(deepseekV4.request_count).toBe(2);

    const gpt4 = response.body.find((m: any) => m.model === 'gpt-4');
    expect(gpt4).toBeDefined();
    expect(gpt4.provider).toBe('openai');
    expect(gpt4.input_tokens).toBe(50);
    expect(gpt4.output_tokens).toBe(25);
    expect(gpt4.total_tokens).toBe(75);
    expect(gpt4.total_cost).toBeCloseTo(0.015);
    expect(gpt4.request_count).toBe(1);
  });
});
