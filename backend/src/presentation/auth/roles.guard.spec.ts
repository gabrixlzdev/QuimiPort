import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { PerfilUsuario } from '../../domain/enums.js';
import { RolesGuard } from './roles.guard.js';

function criarContexto(perfil: PerfilUsuario): ExecutionContext {
  return {
    getHandler: () => vi.fn(),
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({
        user: { sub: 'usuario-1', login: 'user', perfil },
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('permite um perfil incluído na regra da rota', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([PerfilUsuario.ADMINISTRADOR]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(criarContexto(PerfilUsuario.ADMINISTRADOR))).toBe(
      true,
    );
  });

  it('nega um perfil não autorizado pela regra da rota', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([PerfilUsuario.ADMINISTRADOR]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(criarContexto(PerfilUsuario.OPERADOR))).toBe(
      false,
    );
  });
});
