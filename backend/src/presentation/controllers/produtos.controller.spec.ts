import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProdutosController } from './produtos.controller.js';
import { CadastrarProdutoUseCase } from '../../application/use-cases/produtos/cadastrar-produto.use-case.js';
import { AtualizarProdutoUseCase } from '../../application/use-cases/produtos/atualizar-produto.use-case.js';
import { InativarProdutoUseCase } from '../../application/use-cases/produtos/inativar-produto.use-case.js';
import type { ProdutoQuimicoOutputDto } from '../../application/dtos/produto-quimico.dto.js';
import type {
  AtualizarProdutoBodyDto,
  CadastrarProdutoBodyDto,
} from '../dtos/produto-quimico.request.dto.js';
import { ProdutoQuimicoNaoEncontradoError } from '../../domain/errors/produto-quimico.errors.js';
import { left, right } from '../../shared/either.js';

const produto = {
  id: 'PRQ2026101901',
  nome: 'Ácido Sulfúrico 98%',
  numeroONU: '1830',
  classeRisco: '8',
  ativo: true,
} as ProdutoQuimicoOutputDto;

describe('ProdutosController - logs de eventos de negócio', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registra no log o produto cadastrado com nome, número ONU e classe de risco', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const execute = vi.fn().mockResolvedValue(right(produto));
    const controller = new ProdutosController(
      { execute } as unknown as CadastrarProdutoUseCase,
      undefined!,
      undefined!,
      undefined!,
      undefined!,
    );

    await controller.cadastrar({} as CadastrarProdutoBodyDto);

    expect(logSpy).toHaveBeenCalledWith(
      'Produto químico cadastrado: id=PRQ2026101901, nome=Ácido Sulfúrico 98%, numeroONU=1830, classeRisco=8',
    );
  });

  it('registra no log a atualização e a inativação do produto', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const execute = vi.fn().mockResolvedValue(right(produto));
    const controller = new ProdutosController(
      undefined!,
      undefined!,
      undefined!,
      { execute } as unknown as AtualizarProdutoUseCase,
      { execute } as unknown as InativarProdutoUseCase,
    );

    await controller.atualizar('PRQ2026101901', {} as AtualizarProdutoBodyDto);
    await controller.inativar('PRQ2026101901');

    expect(logSpy).toHaveBeenCalledWith(
      'Produto químico atualizado: id=PRQ2026101901',
    );
    expect(logSpy).toHaveBeenCalledWith(
      'Produto químico inativado: id=PRQ2026101901',
    );
  });

  it('não registra evento no log quando o produto não é encontrado', async () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const execute = vi
      .fn()
      .mockResolvedValue(left(new ProdutoQuimicoNaoEncontradoError('PRQ-X')));
    const controller = new ProdutosController(
      undefined!,
      undefined!,
      undefined!,
      undefined!,
      { execute } as unknown as InativarProdutoUseCase,
    );

    const erro = await controller.inativar('PRQ-X').catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(HttpException);
    expect((erro as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(logSpy).not.toHaveBeenCalled();
  });
});
