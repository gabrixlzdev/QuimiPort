import bcrypt from 'bcrypt';
import type { DataSource, EntityManager } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import { PerfilUsuario } from '../../domain/enums.js';
import { UsuarioOrmEntity } from './entities/usuario.orm-entity.js';
import { seedInitialAdministrator } from './seed-initial-admin.js';

function criarDataSource(administradoresExistentes = 0) {
  const saved: UsuarioOrmEntity[] = [];
  const repository = {
    count: vi.fn().mockResolvedValue(administradoresExistentes),
    create: vi.fn((usuario: Partial<UsuarioOrmEntity>) => usuario),
    save: vi.fn(async (usuario: UsuarioOrmEntity) => {
      saved.push(usuario);
      return usuario;
    }),
  };
  const manager = {
    query: vi.fn().mockResolvedValue(undefined),
    getRepository: vi.fn().mockReturnValue(repository),
  };
  const dataSource = {
    transaction: vi.fn(
      async (callback: (manager: EntityManager) => Promise<boolean>) =>
        callback(manager as unknown as EntityManager),
    ),
  } as unknown as DataSource;

  return { dataSource, manager, repository, saved };
}

describe('seedInitialAdministrator', () => {
  it('creates the first administrator with a normalized login and hashed password', async () => {
    const { dataSource, manager, repository, saved } = criarDataSource();

    const created = await seedInitialAdministrator(dataSource, {
      login: ' Admin ',
      password: 'strong-initial-password',
    });

    expect(created).toBe(true);
    expect(manager.query).toHaveBeenCalledOnce();
    expect(repository.save).toHaveBeenCalledOnce();
    expect(saved[0]).toMatchObject({
      nome: 'Administrador inicial',
      login: 'admin',
      email: 'admin@quimiport.invalid',
      perfil: PerfilUsuario.ADMINISTRADOR,
      ativo: true,
    });
    expect(
      await bcrypt.compare('strong-initial-password', saved[0].senhaHash),
    ).toBe(true);
  });

  it('does not require credentials or create a duplicate when an administrator exists', async () => {
    const { dataSource, repository, saved } = criarDataSource(1);

    const created = await seedInitialAdministrator(dataSource, {});

    expect(created).toBe(false);
    expect(repository.save).not.toHaveBeenCalled();
    expect(saved).toHaveLength(0);
  });

  it('fails explicitly when no administrator exists and credentials are missing', async () => {
    const { dataSource, repository } = criarDataSource();

    await expect(seedInitialAdministrator(dataSource, {})).rejects.toThrow(
      'ADMIN_INITIAL_LOGIN deve conter',
    );
    expect(repository.save).not.toHaveBeenCalled();
  });
});
