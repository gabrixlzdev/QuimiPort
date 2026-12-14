import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../../app.module.js';
import { seedInitialAdministrator } from './seed-initial-admin.js';

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const config = app.get(ConfigService);
    const created = await seedInitialAdministrator(app.get(DataSource), {
      login: config.get<string>('ADMIN_INITIAL_LOGIN'),
      password: config.get<string>('ADMIN_INITIAL_PASSWORD'),
    });

    console.log(
      created
        ? 'Administrador inicial criado.'
        : 'Administrador já existente; seed ignorado.',
    );
  } finally {
    await app.close();
  }
}

await seed();
