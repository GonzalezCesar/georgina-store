import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './common/decorators/public.decorator.js';

@ApiTags('health')
@Controller()
export class AppController {
  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Comprobar que la API está en línea' })
  health() {
    return {
      status: 'ok',
      name: 'Georgina Atelier API',
      timestamp: new Date().toISOString(),
    };
  }
}
