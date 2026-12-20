import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PerfilUsuario } from '../../domain/enums.js';
import { Roles } from '../auth/auth.decorators.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { CadastrarProdutoUseCase } from '../../application/use-cases/produtos/cadastrar-produto.use-case.js';
import { ListarProdutosUseCase } from '../../application/use-cases/produtos/listar-produtos.use-case.js';
import { BuscarProdutoUseCase } from '../../application/use-cases/produtos/buscar-produto.use-case.js';
import { AtualizarProdutoUseCase } from '../../application/use-cases/produtos/atualizar-produto.use-case.js';
import { InativarProdutoUseCase } from '../../application/use-cases/produtos/inativar-produto.use-case.js';
import * as produtoQuimicoDto from '../../application/dtos/produto-quimico.dto.js';
import {
  CadastrarProdutoBodyDto,
  AtualizarProdutoBodyDto,
} from '../dtos/produto-quimico.request.dto.js';
import { toHttpException } from '../errors/domain-error-http.mapper.js';

@ApiTags('Produtos Químicos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('produtos-quimicos')
export class ProdutosController {
  private readonly logger = new Logger(ProdutosController.name);

  constructor(
    private readonly cadastrarProdutoUseCase: CadastrarProdutoUseCase,
    private readonly listarProdutosUseCase: ListarProdutosUseCase,
    private readonly buscarProdutoUseCase: BuscarProdutoUseCase,
    private readonly atualizarProdutoUseCase: AtualizarProdutoUseCase,
    private readonly inativarProdutoUseCase: InativarProdutoUseCase,
  ) {}

  @Post()
  @Roles(PerfilUsuario.OPERADOR, PerfilUsuario.ADMINISTRADOR)
  @ApiOperation({ summary: 'Cadastrar um novo produto químico' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Produto químico cadastrado com sucesso.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Dados cadastrais inválidos (nome, classe de risco ou ONU ausentes).',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Já existe um produto com o mesmo nome e classe de risco.',
  })
  async cadastrar(
    @Body() body: CadastrarProdutoBodyDto,
  ): Promise<produtoQuimicoDto.ProdutoQuimicoOutputDto> {
    const resultado = await this.cadastrarProdutoUseCase.execute(body);
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    const produto = resultado.value;
    this.logger.log(
      `Produto químico cadastrado: id=${produto.id}, nome=${produto.nome}, numeroONU=${produto.numeroONU}, classeRisco=${produto.classeRisco}`,
    );
    return produto;
  }

  @Get()
  @Roles(
    PerfilUsuario.ADMINISTRADOR,
    PerfilUsuario.OPERADOR,
    PerfilUsuario.DESPACHANTE,
  )
  @ApiOperation({ summary: 'Listar todos os produtos químicos cadastrados' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lista de produtos químicos retornada com sucesso.',
  })
  async listar(): Promise<produtoQuimicoDto.ProdutoQuimicoOutputDto[]> {
    const resultado = await this.listarProdutosUseCase.execute();
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    return resultado.value;
  }

  @Get(':id')
  @Roles(
    PerfilUsuario.ADMINISTRADOR,
    PerfilUsuario.OPERADOR,
    PerfilUsuario.DESPACHANTE,
  )
  @ApiOperation({ summary: 'Buscar produto químico por ID' })
  @ApiParam({
    name: 'id',
    description: 'Identificador do produto químico (ex: PRQ-...)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Produto químico encontrado.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Produto químico não encontrado.',
  })
  async buscar(
    @Param('id') id: string,
  ): Promise<produtoQuimicoDto.ProdutoQuimicoOutputDto> {
    const resultado = await this.buscarProdutoUseCase.execute(id);
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    return resultado.value;
  }

  @Put(':id')
  @Roles(PerfilUsuario.OPERADOR, PerfilUsuario.ADMINISTRADOR)
  @ApiOperation({
    summary: 'Atualizar dados cadastrais de um produto químico',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador do produto químico a ser atualizado',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Produto atualizado com sucesso.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dados cadastrais inválidos.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Produto químico não encontrado.',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Novo nome e classe de risco já pertencem a outro produto.',
  })
  async atualizar(
    @Param('id') id: string,
    @Body() body: AtualizarProdutoBodyDto,
  ): Promise<produtoQuimicoDto.ProdutoQuimicoOutputDto> {
    const resultado = await this.atualizarProdutoUseCase.execute(id, body);
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    this.logger.log(`Produto químico atualizado: id=${id}`);
    return resultado.value;
  }

  @Patch(':id/inativar')
  @Roles(PerfilUsuario.OPERADOR, PerfilUsuario.ADMINISTRADOR)
  @ApiOperation({ summary: 'Inativar um produto químico' })
  @ApiParam({
    name: 'id',
    description: 'Identificador do produto químico a ser inativado',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Produto químico inativado com sucesso.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Produto químico não encontrado.',
  })
  async inativar(
    @Param('id') id: string,
  ): Promise<produtoQuimicoDto.ProdutoQuimicoOutputDto> {
    const resultado = await this.inativarProdutoUseCase.execute(id);
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    this.logger.log(`Produto químico inativado: id=${id}`);
    return resultado.value;
  }
}
