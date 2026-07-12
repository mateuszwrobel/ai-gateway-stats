import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { ModelsModule } from './models/models.module';

@Module({
  imports: [ConfigModule.forRoot(), DatabaseModule, ModelsModule],
})
export class AppModule {}
