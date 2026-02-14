import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { MeterTelemetryDto } from './dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from './dto/vehicle-telemetry.dto';
import { TelemetryRepository } from './telemetry.repository';

type IngestResult = {
  acceptedType: 'meter' | 'vehicle';
  receivedAt: string;
};

@Injectable()
export class TelemetryService {
  constructor(private readonly telemetryRepository: TelemetryRepository) {}

  async ingest(rawPayload: unknown): Promise<IngestResult> {
    if (this.isMeterShape(rawPayload)) {
      const payload = this.validatePayload(MeterTelemetryDto, rawPayload);
      await this.telemetryRepository.insertMeterHistory(payload);
      await this.telemetryRepository.upsertLiveMeter(payload);

      return {
        acceptedType: 'meter',
        receivedAt: new Date().toISOString()
      };
    }

    if (this.isVehicleShape(rawPayload)) {
      const payload = this.validatePayload(VehicleTelemetryDto, rawPayload);
      await this.telemetryRepository.insertVehicleHistory(payload);
      await this.telemetryRepository.upsertLiveVehicle(payload);

      return {
        acceptedType: 'vehicle',
        receivedAt: new Date().toISOString()
      };
    }

    throw new BadRequestException(
      'Unrecognized telemetry payload. Expected meter payload with meterId or vehicle payload with vehicleId.'
    );
  }

  private validatePayload<T extends object>(
    dtoClass: new () => T,
    payload: unknown
  ): T {
    const dto = plainToInstance(dtoClass, payload);
    const errors = validateSync(dto as object, {
      whitelist: true,
      forbidNonWhitelisted: true
    });

    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    return dto;
  }

  private isMeterShape(payload: unknown): payload is MeterTelemetryDto {
    return typeof payload === 'object' && payload !== null && 'meterId' in payload;
  }

  private isVehicleShape(payload: unknown): payload is VehicleTelemetryDto {
    return typeof payload === 'object' && payload !== null && 'vehicleId' in payload;
  }
}
