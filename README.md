# High-Scale Energy Ingestion Engine

NestJS + PostgreSQL backend for ingesting dual telemetry streams (Smart Meter AC + Vehicle DC), storing hot/cold data paths, and serving 24h performance analytics without full table scans.

## Why this design

- **Polymorphic ingestion**: a single endpoint accepts meter and vehicle payloads and validates shape-specific rules.
- **Cold path (append-only)**: every heartbeat is persisted with `INSERT` into history tables for auditability and long-term analytics.
- **Hot path (current state)**: latest device state is maintained with `UPSERT` in live tables for O(1) dashboard lookups.
- **Correlation strategy**: `fleet_assets(vehicle_id <-> meter_id)` provides deterministic AC/DC joining for analytics.
- **Scan avoidance**: analytics query filters by `(vehicle_id, observed_at)` and `(meter_id, observed_at)` using composite indexes.

## Scale note (14.4M/day)

For 10,000 devices with 1 reading/minute:

- `10,000 * 1,440 = 14.4M` rows/day per stream
- Two streams (meter + vehicle) => `28.8M` rows/day total ingestion

This implementation is built around write-heavy ingest with indexed, bounded-time aggregation queries.

## Tech Stack

- NestJS (TypeScript)
- PostgreSQL 16
- TypeORM (migrations + raw SQL for hot path performance)
- Docker Compose

## Run with Docker

```bash
docker compose up --build
```

Service URL: `http://localhost:3000`

## API

All routes are prefixed with `/v1`.

### 1. Link a vehicle to a meter

`POST /v1/assets/link`

```json
{
  "vehicleId": "veh-1001",
  "meterId": "meter-2001"
}
```

### 2. Ingest meter telemetry

`POST /v1/ingest/telemetry`

```json
{
  "meterId": "meter-2001",
  "kwhConsumedAc": 4.82,
  "voltage": 231.7,
  "timestamp": "2026-02-14T10:00:00Z"
}
```

### 3. Ingest vehicle telemetry

`POST /v1/ingest/telemetry`

```json
{
  "vehicleId": "veh-1001",
  "soc": 67.2,
  "kwhDeliveredDc": 3.95,
  "batteryTemp": 33.4,
  "timestamp": "2026-02-14T10:00:00Z"
}
```

### 4. 24h analytics endpoint

`GET /v1/analytics/performance/:vehicleId`

Example:

```bash
curl http://localhost:3000/v1/analytics/performance/veh-1001
```

Response shape:

```json
{
  "vehicleId": "veh-1001",
  "windowStart": "2026-02-13T10:00:00.000Z",
  "windowEnd": "2026-02-14T10:00:00.000Z",
  "totalAcConsumedKwh": 115.224,
  "totalDcDeliveredKwh": 97.113,
  "efficiencyRatio": 0.8428,
  "averageBatteryTemp": 34.21
}
```

## Data model

### Cold (history)

- `meter_telemetry_history`
- `vehicle_telemetry_history`

Both are append-only and timestamped.

### Hot (operational)

- `live_meter_status`
- `live_vehicle_status`

Both use primary-key `UPSERT` to always reflect current state.

### Correlation

- `fleet_assets`
- Enforces one active `meter_id` per `vehicle_id` mapping.

## Query performance

Indexes created by migration:

- `meter_telemetry_history (meter_id, observed_at DESC)`
- `vehicle_telemetry_history (vehicle_id, observed_at DESC)`
- BRIN indexes on `observed_at` for large time-series scans

The analytics query is constrained to 24h and ID predicates, preventing full-history table scans.

## Project layout

- `src/telemetry` ingestion controller/service/repository
- `src/assets` asset correlation endpoint
- `src/analytics` 24h performance endpoint
- `src/database/migrations` schema + index creation

## Local (non-docker) run

1. Copy `.env.example` to `.env`
2. Start PostgreSQL
3. Install deps and run:

```bash
npm install
npm run start:dev
```

Migrations run automatically on app startup.
# powerproject
