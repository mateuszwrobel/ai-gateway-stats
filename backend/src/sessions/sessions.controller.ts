import { Controller, Get } from '@nestjs/common';
import { SessionsService, SessionRecord } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  findAll(): SessionRecord[] {
    return this.sessionsService.findAll();
  }
}
