import { Controller, Get } from '@nestjs/common';
import { ModelsService, ModelStats } from './models.service';

@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Get()
  findAll(): ModelStats[] {
    return this.modelsService.findAll();
  }
}
