import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service.js';
import { Public } from '../common/decorators/public.decorator.js';
import { TrackEventDto } from './dto/track-event.dto.js';
import { SummaryQueryDto } from './dto/summary-query.dto.js';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Public()
  @Post('event')
  @ApiOperation({ summary: 'Registrar un evento anónimo de interés' })
  track(@Body() dto: TrackEventDto) {
    return this.analyticsService.track(dto);
  }

  @Get('summary')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Resumen de métricas del dashboard' })
  summary(@Query() query: SummaryQueryDto) {
    return this.analyticsService.summary(query);
  }
}
