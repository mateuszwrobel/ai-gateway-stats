import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseService } from './database.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: DatabaseService,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbPath = configService.get<string>('DB_PATH', './data/gateway-stats.db');
        return new DatabaseService(dbPath, { readonly: true });
      },
    },
  ],
  exports: [DatabaseService],
})
export class DatabaseModule {}
