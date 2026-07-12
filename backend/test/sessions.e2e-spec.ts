import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseService } from '../src/database/database.service';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('SessionsController (e2e)', () => {
  let app: INestApplication;
  let dbPath: string;

  beforeAll(async () => {
    dbPath = path.join(os.tmpdir(), `test-sessions-${Date.now()}.db`);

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
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost, request_id)
      VALUES ('2024-01-01T00:00:00Z', 'deepseek', 'deepseek-v4', 100, 50, 0.01, 0.02, 0.03, 'req-1');
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost, request_id)
      VALUES ('2024-01-02T00:00:00Z', 'openai', 'gpt-4', 50, 25, 0.005, 0.01, 0.015, 'req-2');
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

  it('GET /sessions returns list of usage records', async () => {
    const response = await request(app.getHttpServer()).get('/sessions').expect(200);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBe(2);

    const record1 = response.body[0];
    expect(record1.id).toBe(2);
    expect(record1.model).toBe('gpt-4');
    expect(record1.provider).toBe('openai');
    expect(record1.input_tokens).toBe(50);
    expect(record1.output_tokens).toBe(25);
    expect(record1.total_cost).toBeCloseTo(0.015);
    expect(record1.request_id).toBe('req-2');

    const record2 = response.body[1];
    expect(record2.id).toBe(1);
    expect(record2.model).toBe('deepseek-v4');
    expect(record2.input_tokens).toBe(100);
    expect(record2.output_tokens).toBe(50);
    expect(record2.total_cost).toBeCloseTo(0.03);
    expect(record2.request_id).toBe('req-1');
  });
});
