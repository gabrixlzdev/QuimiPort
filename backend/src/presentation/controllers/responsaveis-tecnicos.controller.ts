import { Body, Controller, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CadastrarResponsavelTecnicoUseCase } from '../../application/use-cases/responsaveis/cadastrar-responsavel-tecnico.use-case.js';
import * as responsavelTecnicoDto from '../../application/dtos/responsavel-tecnico.dto.js';
import { CadastrarResponsavelTecnicoBodyDto } from '../dtos/responsavel-tecnico.request.dto.js';
import { toHttpException } from '../errors/domain-error-http.mapper.js';
import { PerfilUsuario } from '../../domain/enums.js';
import { Roles } from '../auth/auth.decorators.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';

@ApiTags('Responsáveis Técnicos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('responsaveis-tecnicos')
export class ResponsaveisTecnicosController {
  constructor(
    private readonly cadastrarResponsavelTecnicoUseCase: CadastrarResponsavelTecnicoUseCase,
  ) {}

  @Post()
  @Roles(PerfilUsuario.OPERADOR, PerfilUsuario.ADMINISTRADOR)
  @ApiOperation({ summary: 'Cadastrar um novo responsável técnico (CRQ/CREA)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Responsável técnico cadastrado com sucesso.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dados inválidos (CPF inválido, registro profissional sem UF ou dados ausentes).',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Token ausente ou inválido.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Perfil sem permissão para cadastrar responsáveis técnicos.',
  })
  async cadastrar(
    @Body() body: CadastrarResponsavelTecnicoBodyDto,
  ): Promise<responsavelTecnicoDto.ResponsavelTecnicoOutputDto> {
    const resultado =
      await this.cadastrarResponsavelTecnicoUseCase.execute(body);
    if (resultado.kind === 'left') throw toHttpException(resultado.error);

    return resultado.value;
  }
}
