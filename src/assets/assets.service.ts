import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LinkAssetDto } from './dto/link-asset.dto';

@Injectable()
export class AssetsService {
  constructor(private readonly dataSource: DataSource) {}

  async link(dto: LinkAssetDto): Promise<{ vehicleId: string; meterId: string }> {
    await this.dataSource.query(
      `
      INSERT INTO fleet_assets (vehicle_id, meter_id, updated_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (vehicle_id)
      DO UPDATE SET meter_id = EXCLUDED.meter_id, updated_at = NOW()
    `,
      [dto.vehicleId, dto.meterId]
    );

    return {
      vehicleId: dto.vehicleId,
      meterId: dto.meterId
    };
  }
}
