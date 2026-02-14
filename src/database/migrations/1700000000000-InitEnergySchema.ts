import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitEnergySchema1700000000000 implements MigrationInterface {
  name = 'InitEnergySchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS pgcrypto');

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS fleet_assets (
        vehicle_id TEXT PRIMARY KEY,
        meter_id TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS meter_telemetry_history (
        id BIGSERIAL PRIMARY KEY,
        meter_id TEXT NOT NULL,
        kwh_consumed_ac NUMERIC(12,4) NOT NULL,
        voltage NUMERIC(10,2) NOT NULL,
        observed_at TIMESTAMPTZ NOT NULL,
        ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS vehicle_telemetry_history (
        id BIGSERIAL PRIMARY KEY,
        vehicle_id TEXT NOT NULL,
        soc NUMERIC(5,2) NOT NULL,
        kwh_delivered_dc NUMERIC(12,4) NOT NULL,
        battery_temp NUMERIC(6,2) NOT NULL,
        observed_at TIMESTAMPTZ NOT NULL,
        ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS live_meter_status (
        meter_id TEXT PRIMARY KEY,
        kwh_consumed_ac NUMERIC(12,4) NOT NULL,
        voltage NUMERIC(10,2) NOT NULL,
        observed_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS live_vehicle_status (
        vehicle_id TEXT PRIMARY KEY,
        soc NUMERIC(5,2) NOT NULL,
        kwh_delivered_dc NUMERIC(12,4) NOT NULL,
        battery_temp NUMERIC(6,2) NOT NULL,
        observed_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_meter_history_meter_time ON meter_telemetry_history (meter_id, observed_at DESC)'
    );
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_vehicle_history_vehicle_time ON vehicle_telemetry_history (vehicle_id, observed_at DESC)'
    );
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_meter_history_time_brin ON meter_telemetry_history USING BRIN (observed_at)'
    );
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_vehicle_history_time_brin ON vehicle_telemetry_history USING BRIN (observed_at)'
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS live_vehicle_status');
    await queryRunner.query('DROP TABLE IF EXISTS live_meter_status');
    await queryRunner.query('DROP TABLE IF EXISTS vehicle_telemetry_history');
    await queryRunner.query('DROP TABLE IF EXISTS meter_telemetry_history');
    await queryRunner.query('DROP TABLE IF EXISTS fleet_assets');
  }
}
