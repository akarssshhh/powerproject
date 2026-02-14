import { DataSource, DataSourceOptions } from 'typeorm';
import { InitEnergySchema1700000000000 } from './migrations/1700000000000-InitEnergySchema';

type DbConfig = {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
};

export function buildDataSourceOptions(config: DbConfig): DataSourceOptions {
  return {
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: config.database,
    logging: false,
    migrations: [InitEnergySchema1700000000000]
  };
}

const appDataSource = new DataSource(
  buildDataSourceOptions({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_NAME ?? 'energy'
  })
);

export default appDataSource;
