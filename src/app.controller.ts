import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiEndpoint } from './common/decorators/api-endpoint.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiEndpoint({
    tags: ['App'],
    summary: 'Health check',
    description: 'Health/greeting check for the API',
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
