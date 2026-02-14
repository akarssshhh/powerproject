import { IsISO8601, IsNumber, IsString, Max, Min } from 'class-validator';

export class VehicleTelemetryDto {
  @IsString()
  vehicleId!: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  soc!: number;

  @IsNumber()
  @Min(0)
  kwhDeliveredDc!: number;

  @IsNumber()
  batteryTemp!: number;

  @IsISO8601()
  timestamp!: string;
}
