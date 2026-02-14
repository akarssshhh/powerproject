import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

type PerformanceSummary = {
  vehicleId: string;
  windowStart: string;
  windowEnd: string;
  totalAcConsumedKwh: number;
  totalDcDeliveredKwh: number;
  efficiencyRatio: number;
  averageBatteryTemp: number;
};

@Injectable()
export class AnalyticsService {
  constructor(private readonly dataSource: DataSource) {}

  async getVehiclePerformance(vehicleId: string): Promise<PerformanceSummary> {
    const rows = await this.dataSource.query(
      `
      WITH bounds AS (
        SELECT NOW() - INTERVAL '24 hours' AS start_at, NOW() AS end_at
      ),
      vehicle_agg AS (
        SELECT
          COUNT(*)::int AS point_count,
          COALESCE(SUM(v.kwh_delivered_dc), 0)::float8 AS total_dc,
          COALESCE(AVG(v.battery_temp), 0)::float8 AS avg_temp
        FROM vehicle_telemetry_history v
        JOIN bounds b ON TRUE
        WHERE v.vehicle_id = $1 AND v.observed_at >= b.start_at
      ),
      linked_meter AS (
        SELECT meter_id
        FROM fleet_assets
        WHERE vehicle_id = $1
      ),
      meter_agg AS (
        SELECT COALESCE(SUM(m.kwh_consumed_ac), 0)::float8 AS total_ac
        FROM meter_telemetry_history m
        JOIN linked_meter lm ON lm.meter_id = m.meter_id
        JOIN bounds b ON TRUE
        WHERE m.observed_at >= b.start_at
      )
      SELECT
        (SELECT start_at FROM bounds)::text AS window_start,
        (SELECT end_at FROM bounds)::text AS window_end,
        (SELECT point_count FROM vehicle_agg) AS point_count,
        (SELECT total_ac FROM meter_agg) AS total_ac,
        (SELECT total_dc FROM vehicle_agg) AS total_dc,
        (SELECT avg_temp FROM vehicle_agg) AS avg_temp
    `,
      [vehicleId]
    );

    if (rows.length === 0 || Number(rows[0].point_count ?? 0) === 0) {
      throw new NotFoundException('No vehicle telemetry found in the last 24 hours');
    }

    const totalAc = Number(rows[0].total_ac ?? 0);
    const totalDc = Number(rows[0].total_dc ?? 0);

    return {
      vehicleId,
      windowStart: rows[0].window_start,
      windowEnd: rows[0].window_end,
      totalAcConsumedKwh: Number(totalAc.toFixed(4)),
      totalDcDeliveredKwh: Number(totalDc.toFixed(4)),
      efficiencyRatio: totalAc > 0 ? Number((totalDc / totalAc).toFixed(4)) : 0,
      averageBatteryTemp: Number(Number(rows[0].avg_temp ?? 0).toFixed(2))
    };
  }
}
