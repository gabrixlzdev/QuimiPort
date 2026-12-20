import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CargasController } from './cargas.controller.js';
import { RealizarInspecaoUseCase } from '../../application/use-cases/inspecoes/realizar-inspecao.use-case.js';
import { AtualizarStatusCargaUseCase } from '../../application/use-cases/cargas/atualizar-status-carga.use-case.js';
import { RegistrarCargaUseCase } from '../../application/use-cases/cargas/registrar-carga.use-case.js';
import { BloquearCargaUseCase } from '../../application/use-cases/cargas/bloquear-carga.use-case.js';
import { LiberarCargaUseCase } from '../../application/use-cases/cargas/liberar-carga.use-case.js';
import type { CargaQuimicaOutputDto } from '../../application/dtos/carga-quimica.dto.js';
import type { RegistrarCargaBodyDto } from '../dtos/carga-quimica.request.dto.js';
import { CargaNaoEncontradaError } from '../../domain/errors/carga-quimica.errors.js';
import { left, right } from '../../shared/either.js';
import {
  PerfilUsuario,
  StatusCarga,
  UnidadeMedida,
} from '../../domain/enums.js';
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

describe('CargasController - logs de eventos de negócio', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registra no log a carga criada com código, produto, status e responsável', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const cargaRegistrada = {
      id: 'carga-1',
      codigoIdentificacao: 'CRQ2026101901',
      produtoQuimicoId: 'PRQ2026101901',
      status: StatusCarga.REGISTRADA,
    } as CargaQuimicaOutputDto;
    const execute = vi.fn().mockResolvedValue(right(cargaRegistrada));
    const controller = new CargasController(
      { execute } as unknown as RegistrarCargaUseCase,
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
    );

    await controller.registrar(
      {
        codigoIdentificacao: 'CRQ2026101901',
        produtoQuimicoId: 'PRQ2026101901',
        quantidadeValor: 100,
        quantidadeUnidade: UnidadeMedida.QUILOGRAMAS,
      } as RegistrarCargaBodyDto,
      criarRequestAutenticado(),
    );

    expect(logSpy).toHaveBeenCalledWith(
      'Carga registrada: id=carga-1, codigo=CRQ2026101901, produto=PRQ2026101901, status=REGISTRADA, responsavel=authenticated-user-id',
    );
  });

  it('registra no log o bloqueio e a liberação da carga com o responsável', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const execute = vi.fn().mockResolvedValue(right(undefined));
    const controller = new CargasController(
      undefined!,
      undefined!,
      undefined!,
      { execute } as unknown as LiberarCargaUseCase,
      { execute } as unknown as BloquearCargaUseCase,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
    );

    await controller.bloquear(
      'carga-1',
      { motivo: 'Avaria no contêiner.' },
      criarRequestAutenticado(),
    );
    await controller.liberar(
      'carga-1',
      { justificativa: 'Documentação regularizada.' },
      criarRequestAutenticado(),
    );

    expect(logSpy).toHaveBeenCalledWith(
      'Carga bloqueada: id=carga-1, responsavel=authenticated-user-id',
    );
    expect(logSpy).toHaveBeenCalledWith(
      'Carga liberada: id=carga-1, responsavel=authenticated-user-id',
    );
  });

  it('registra no log a alteração de status com o novo status', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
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
      { status: StatusCarga.EM_ANALISE, motivo: 'Início da análise.' },
      criarRequestAutenticado(),
    );

    expect(logSpy).toHaveBeenCalledWith(
      'Status da carga alterado: id=carga-1, novoStatus=EM_ANALISE, responsavel=authenticated-user-id',
    );
  });

  it('não registra evento no log quando a regra de negócio recusa a operação', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const execute = vi
      .fn()
      .mockResolvedValue(
        left(new CargaNaoEncontradaError('carga-inexistente')),
      );
    const controller = new CargasController(
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      { execute } as unknown as BloquearCargaUseCase,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
    );

    const erro = await controller
      .bloquear(
        'carga-inexistente',
        { motivo: 'Avaria no contêiner.' },
        criarRequestAutenticado(),
      )
      .catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(HttpException);
    expect((erro as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(logSpy).not.toHaveBeenCalled();
  });
});
