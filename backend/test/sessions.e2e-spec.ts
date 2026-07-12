import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseService } from '../src/database/database.service';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

function createDb(dbPath: string, sql: string) {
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
    ${sql}
  `);
  db.close();
}

async function createApp(dbPath: string): Promise<INestApplication> {
  process.env.DB_PATH = dbPath;

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(DatabaseService)
    .useFactory({
      factory: () => new DatabaseService(dbPath, { readonly: false }),
    })
    .compile();

  const app = moduleFixture.createNestApplication();
  await app.init();
  return app;
}

describe('SessionsController (e2e)', () => {
  describe('with seeded data', () => {
    let app: INestApplication;
    let dbPath: string;

    beforeAll(async () => {
      dbPath = path.join(os.tmpdir(), `test-sessions-seeded-${Date.now()}.db`);
      createDb(
        dbPath,
        `
        INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost, request_id)
        VALUES ('2024-01-01T00:00:00Z', 'deepseek', 'deepseek-v4', 100, 50, 0.01, 0.02, 0.03, 'req-1');
        INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost, request_id)
        VALUES ('2024-01-02T00:00:00Z', 'openai', 'gpt-4', 50, 25, 0.005, 0.01, 0.015, 'req-2');
        INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost, request_id)
        VALUES ('2024-01-02T01:00:00Z', 'openai', 'gpt-4', 30, 15, 0.003, 0.006, 0.009, 'req-3');
      `,
      );
      app = await createApp(dbPath);
    });

    afterAll(async () => {
      await app.close();
      if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    });

    it('returns list of usage records ordered by timestamp desc', async () => {
      const response = await request(app.getHttpServer()).get('/sessions').expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(3);

      expect(response.body[0].id).toBe(3);
      expect(response.body[1].id).toBe(2);
      expect(response.body[2].id).toBe(1);
    });

    it('returns complete record data', async () => {
      const response = await request(app.getHttpServer()).get('/sessions').expect(200);

      const record = response.body[0];
      expect(record.model).toBe('gpt-4');
      expect(record.provider).toBe('openai');
      expect(record.input_tokens).toBe(30);
      expect(record.output_tokens).toBe(15);
      expect(record.total_cost).toBeCloseTo(0.009);
      expect(record.request_id).toBe('req-3');
    });

    it('includes all schema fields', async () => {
      const response = await request(app.getHttpServer()).get('/sessions').expect(200);

      const record = response.body[0];
      expect(record).toHaveProperty('id');
      expect(record).toHaveProperty('timestamp');
      expect(record).toHaveProperty('provider');
      expect(record).toHaveProperty('model');
      expect(record).toHaveProperty('input_tokens');
      expect(record).toHaveProperty('output_tokens');
      expect(record).toHaveProperty('cache_hit_tokens');
      expect(record).toHaveProperty('cache_miss_tokens');
      expect(record).toHaveProperty('latency_ms');
      expect(record).toHaveProperty('input_cost');
      expect(record).toHaveProperty('output_cost');
      expect(record).toHaveProperty('cache_hit_cost');
      expect(record).toHaveProperty('total_cost');
      expect(record).toHaveProperty('request_id');
      expect(record).toHaveProperty('stream');
    });
  });

  describe('with empty database', () => {
    let app: INestApplication;
    let dbPath: string;

    beforeAll(async () => {
      dbPath = path.join(os.tmpdir(), `test-sessions-empty-${Date.now()}.db`);
      createDb(dbPath, '');
      app = await createApp(dbPath);
    });

    afterAll(async () => {
      await app.close();
      if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    });

    it('returns empty array when no records exist', async () => {
      const response = await request(app.getHttpServer()).get('/sessions').expect(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(0);
    });
  });
});
