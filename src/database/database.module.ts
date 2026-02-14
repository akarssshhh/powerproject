import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from './data-source';

@Global()
@Module({
  providers: [
    {
      provide: DataSource,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<DataSource> => {
        const dataSource = new DataSource(
          buildDataSourceOptions({
            host: configService.get<string>('DB_HOST') ?? 'localhost',
            port: Number(configService.get<string>('DB_PORT') ?? 5432),
            username: configService.get<string>('DB_USER') ?? 'postgres',
            password: configService.get<string>('DB_PASSWORD') ?? 'postgres',
            database: configService.get<string>('DB_NAME') ?? 'energy'
          })
        );

        await dataSource.initialize();
        await dataSource.runMigrations();

        return dataSource;
      }
    }
  ],
  exports: [DataSource]
})
export class DatabaseModule {}
