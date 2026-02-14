import { Controller, Get, Param } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('performance/:vehicleId')
  async getPerformance(@Param('vehicleId') vehicleId: string): Promise<{
    vehicleId: string;
    windowStart: string;
    windowEnd: string;
    totalAcConsumedKwh: number;
    totalDcDeliveredKwh: number;
    efficiencyRatio: number;
    averageBatteryTemp: number;
  }> {
    return this.analyticsService.getVehiclePerformance(vehicleId);
  }
}
