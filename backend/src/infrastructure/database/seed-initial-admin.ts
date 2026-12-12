import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import type { DataSource } from 'typeorm';
import { PerfilUsuario } from '../../domain/enums.js';
import { normalizarLogin } from '../../domain/entities/usuario.entity.js';
import { UsuarioOrmEntity } from './entities/usuario.orm-entity.js';

export interface InitialAdminCredentials {
  login?: string;
  password?: string;
}

export async function seedInitialAdministrator(
  dataSource: DataSource,
  credentials: InitialAdminCredentials,
): Promise<boolean> {
  return dataSource.transaction(async (manager) => {
    await manager.query('SELECT pg_advisory_xact_lock($1, $2)', [184, 7793]);

    const repository = manager.getRepository(UsuarioOrmEntity);
    const administratorCount = await repository.count({
      where: { perfil: PerfilUsuario.ADMINISTRADOR },
    });

    if (administratorCount > 0) {
      return false;
    }

    const login = normalizarLogin(credentials.login ?? '');
    const password = credentials.password ?? '';

    if (!/^[a-z0-9._-]{3,64}$/.test(login)) {
      throw new Error(
        'ADMIN_INITIAL_LOGIN deve conter de 3 a 64 caracteres alfanuméricos, ponto, hífen ou sublinhado.',
      );
    }
    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error(
        'ADMIN_INITIAL_PASSWORD deve conter ao menos 12 caracteres e no máximo 72 bytes.',
      );
    }

    const administrator = repository.create({
      id: randomUUID(),
      nome: 'Administrador inicial',
      login,
      email: `${login}@quimiport.invalid`,
      senhaHash: await bcrypt.hash(password, 12),
      perfil: PerfilUsuario.ADMINISTRADOR,
      ativo: true,
    });

    await repository.save(administrator);
    return true;
  });
}
