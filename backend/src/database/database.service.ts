import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import Database from 'better-sqlite3';

export interface DatabaseOptions {
  readonly?: boolean;
}

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private db: Database.Database;

  constructor(
    private readonly dbPath: string,
    private readonly options: DatabaseOptions = { readonly: true },
  ) {}

  onModuleInit() {
    this.db = new Database(this.dbPath, { readonly: this.options.readonly });
    if (!this.options.readonly) {
      this.db.pragma('journal_mode = WAL');
    }
    this.logger.log(`Connected to database at ${this.dbPath} (readonly: ${this.options.readonly})`);
  }

  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): T[] {
    const stmt = this.db.prepare(sql);
    return (params ? stmt.all(...params) : stmt.all()) as T[];
  }

  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): T | undefined {
    const stmt = this.db.prepare(sql);
    return (params ? stmt.get(...params) : stmt.get()) as T | undefined;
  }
}
