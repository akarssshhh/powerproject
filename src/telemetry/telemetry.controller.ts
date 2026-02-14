import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';

@Controller('ingest')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('telemetry')
  @HttpCode(HttpStatus.ACCEPTED)
  async ingestTelemetry(@Body() payload: unknown): Promise<{
    acceptedType: 'meter' | 'vehicle';
    receivedAt: string;
  }> {
    return this.telemetryService.ingest(payload);
  }
}
