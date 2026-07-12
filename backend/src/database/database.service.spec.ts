import { DatabaseService } from './database.service';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('DatabaseService', () => {
  let service: DatabaseService;
  let dbPath: string;

  beforeAll(() => {
    dbPath = path.join(os.tmpdir(), `test-gateway-${Date.now()}.db`);
    const testDb = new Database(dbPath);
    testDb.exec(`
      CREATE TABLE usage_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        provider TEXT NOT NULL,
        model TEXT NOT NULL,
        input_tokens INTEGER NOT NULL DEFAULT 0,
        output_tokens INTEGER NOT NULL DEFAULT 0,
        input_cost REAL NOT NULL DEFAULT 0,
        output_cost REAL NOT NULL DEFAULT 0,
        total_cost REAL NOT NULL DEFAULT 0
      );
      INSERT INTO usage_records (timestamp, provider, model, input_tokens, output_tokens, input_cost, output_cost, total_cost)
      VALUES ('2024-01-01T00:00:00Z', 'deepseek', 'deepseek-v4', 100, 50, 0.01, 0.02, 0.03);
    `);
    testDb.close();
    service = new DatabaseService(dbPath, { readonly: false });
    service.onModuleInit();
  });

  afterAll(() => {
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
  });

  it('should query all rows', () => {
    const rows = service.all('SELECT * FROM usage_records');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ provider: 'deepseek', model: 'deepseek-v4' });
  });

  it('should get a single row', () => {
    const row = service.get('SELECT * FROM usage_records WHERE id = ?', [1]);
    expect(row).toBeDefined();
    expect(row!.model).toBe('deepseek-v4');
  });

  it('should return undefined for missing row', () => {
    const row = service.get('SELECT * FROM usage_records WHERE id = ?', [999]);
    expect(row).toBeUndefined();
  });
});
