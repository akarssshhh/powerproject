import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MeterTelemetryDto } from './dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from './dto/vehicle-telemetry.dto';

@Injectable()
export class TelemetryRepository {
  constructor(private readonly dataSource: DataSource) {}

  async insertMeterHistory(payload: MeterTelemetryDto): Promise<void> {
    await this.dataSource.query(
      `
      INSERT INTO meter_telemetry_history (meter_id, kwh_consumed_ac, voltage, observed_at)
      VALUES ($1, $2, $3, $4)
    `,
      [payload.meterId, payload.kwhConsumedAc, payload.voltage, payload.timestamp]
    );
  }

  async upsertLiveMeter(payload: MeterTelemetryDto): Promise<void> {
    await this.dataSource.query(
      `
      INSERT INTO live_meter_status (meter_id, kwh_consumed_ac, voltage, observed_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (meter_id)
      DO UPDATE SET
        kwh_consumed_ac = EXCLUDED.kwh_consumed_ac,
        voltage = EXCLUDED.voltage,
        observed_at = EXCLUDED.observed_at,
        updated_at = NOW()
    `,
      [payload.meterId, payload.kwhConsumedAc, payload.voltage, payload.timestamp]
    );
  }

  async insertVehicleHistory(payload: VehicleTelemetryDto): Promise<void> {
    await this.dataSource.query(
      `
      INSERT INTO vehicle_telemetry_history (vehicle_id, soc, kwh_delivered_dc, battery_temp, observed_at)
      VALUES ($1, $2, $3, $4, $5)
    `,
      [payload.vehicleId, payload.soc, payload.kwhDeliveredDc, payload.batteryTemp, payload.timestamp]
    );
  }

  async upsertLiveVehicle(payload: VehicleTelemetryDto): Promise<void> {
    await this.dataSource.query(
      `
      INSERT INTO live_vehicle_status (vehicle_id, soc, kwh_delivered_dc, battery_temp, observed_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      ON CONFLICT (vehicle_id)
      DO UPDATE SET
        soc = EXCLUDED.soc,
        kwh_delivered_dc = EXCLUDED.kwh_delivered_dc,
        battery_temp = EXCLUDED.battery_temp,
        observed_at = EXCLUDED.observed_at,
        updated_at = NOW()
    `,
      [payload.vehicleId, payload.soc, payload.kwhDeliveredDc, payload.batteryTemp, payload.timestamp]
    );
  }
}
