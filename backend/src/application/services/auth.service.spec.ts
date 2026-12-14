import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { describe, expect, it } from 'vitest';
import { PerfilUsuario } from '../../domain/enums.js';
import type { UsuarioComCredenciais } from '../../domain/entities/usuario.entity.js';
import type { IUsuarioRepository } from '../../domain/repositories/iusuario.repository.interface.js';
import { AuthService } from './auth.service.js';

const usuarioBase: Omit<UsuarioComCredenciais, 'senhaHash'> = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  nome: 'Administrador',
  login: 'admin',
  email: 'admin@example.test',
  perfil: PerfilUsuario.ADMINISTRADOR,
  ativo: true,
  dataCriacao: new Date('2026-01-01T00:00:00.000Z'),
  dataAtualizacao: new Date('2026-01-01T00:00:00.000Z'),
};

function criarRepositorio(
  usuario: UsuarioComCredenciais | null,
): IUsuarioRepository {
  return {
    salvar: async () => usuarioBase,
    buscarPorId: async () => usuarioBase,
    buscarPorLogin: async () => usuarioBase,
    buscarCredenciaisPorLogin: async () => usuario,
    listar: async () => ({ usuarios: [], total: 0 }),
    atualizar: async () => usuarioBase,
    desativar: async () => false,
    contarAtivosPorPerfil: async () => 1,
  };
}

describe('AuthService', () => {
  it('retorna uma falha genérica quando as credenciais não correspondem', async () => {
    const senhaHash = await bcrypt.hash('senha-correta', 4);
    const usuario: UsuarioComCredenciais = {
      ...usuarioBase,
      senhaHash,
    };
    const jwtService = new JwtService({ secret: 'a'.repeat(32) });
    const service = new AuthService(criarRepositorio(usuario), jwtService);

    await expect(
      service.validarCredenciais('admin', 'senha-incorreta'),
    ).rejects.toThrow('Login ou senha inválidos.');
  });

  it('emite JWT com sub, login e perfil após validar as credenciais', async () => {
    const senhaHash = await bcrypt.hash('senha-correta', 4);
    const usuario: UsuarioComCredenciais = {
      ...usuarioBase,
      senhaHash,
    };
    const jwtService = new JwtService({
      secret: 'a'.repeat(32),
      signOptions: { expiresIn: '5m' },
    });
    const service = new AuthService(criarRepositorio(usuario), jwtService);

    const response = await service.autenticar(
      'admin',
      'senha-correta',
      PerfilUsuario.ADMINISTRADOR,
    );
    const payload = await jwtService.verifyAsync(response.accessToken);

    expect(response.tokenType).toBe('Bearer');
    expect(payload).toMatchObject({
      sub: usuario.id,
      login: usuario.login,
      perfil: usuario.perfil,
    });
  });
});
