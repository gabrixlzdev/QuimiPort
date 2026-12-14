import { describe, expect, it, vi } from 'vitest';
import { CargasController } from './cargas.controller.js';
import { RealizarInspecaoUseCase } from '../../application/use-cases/inspecoes/realizar-inspecao.use-case.js';
import { AtualizarStatusCargaUseCase } from '../../application/use-cases/cargas/atualizar-status-carga.use-case.js';
import { right } from '../../shared/either.js';
import { PerfilUsuario, StatusCarga } from '../../domain/enums.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';

function criarRequestAutenticado(): AuthenticatedRequest {
  return {
    user: {
      sub: 'authenticated-user-id',
      login: 'operador',
      perfil: PerfilUsuario.OPERADOR,
    },
  } as AuthenticatedRequest;
}

describe('CargasController', () => {
  it('converte as datas ISO da inspeção em objetos Date antes de chamar o caso de uso', async () => {
    const execute = vi.fn().mockResolvedValue(right(undefined));
    const controller = new CargasController(
      undefined!,
      undefined!,
      { execute } as unknown as RealizarInspecaoUseCase,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
    );

    await controller.registrarInspecao(
      'carga-1',
      {
        dataSolicitacao: '2026-10-22T09:00:00.000Z',
        dataRealizacao: '2026-10-27T10:30:00.000Z',
        resultado: 'APROVADO',
      },
      criarRequestAutenticado(),
    );

    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({
        cargaQuimicaId: 'carga-1',
        inspetorId: 'authenticated-user-id',
        dataSolicitacao: new Date('2026-10-22T09:00:00.000Z'),
        dataRealizacao: new Date('2026-10-27T10:30:00.000Z'),
      }),
    );
    const [input] = execute.mock.calls[0];
    expect(input.dataSolicitacao).toBeInstanceOf(Date);
    expect(input.dataRealizacao).toBeInstanceOf(Date);
  });

  it('usa o sub do JWT como responsável pela alteração de status', async () => {
    const execute = vi.fn().mockResolvedValue(right(undefined));
    const controller = new CargasController(
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      { execute } as unknown as AtualizarStatusCargaUseCase,
    );

    await controller.atualizarStatus(
      'carga-1',
      {
        status: StatusCarga.CANCELADA,
        motivo: 'Cancelamento solicitado.',
      },
      criarRequestAutenticado(),
    );

    expect(execute).toHaveBeenCalledWith({
      cargaQuimicaId: 'carga-1',
      status: StatusCarga.CANCELADA,
      motivo: 'Cancelamento solicitado.',
      responsavelId: 'authenticated-user-id',
    });
  });
});
