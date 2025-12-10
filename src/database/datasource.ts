import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';

config(); // Load .env file agar process.env terisi sebelum ConfigService jalan

const configService = new ConfigService();

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: configService.getOrThrow<string>('DB_HOST'),
  port: parseInt(configService.getOrThrow<string>('DB_PORT')),
  username: configService.getOrThrow<string>('DB_USER'),
  password: configService.getOrThrow<string>('DB_PASSWORD'),
  database: configService.getOrThrow<string>('DB_NAME'),
  schema: configService.getOrThrow<string>('DB_SCHEMA'),
  
  entities: [__dirname + '/entities/*{.ts,.js}'], 
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  
  migrationsTableName: 'migrations',
  migrationsRun: false,
  synchronize: process.env.APP_ENV !== 'production', 
  logging: process.env.APP_ENV !== 'production',
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;