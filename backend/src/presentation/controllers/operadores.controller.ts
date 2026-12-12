import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from '../../application/services/auth.service.js';
import { AtualizarUsuarioUseCase } from '../../application/use-cases/usuarios/atualizar-usuario.use-case.js';
import { CadastrarUsuarioUseCase } from '../../application/use-cases/usuarios/cadastrar-usuario.use-case.js';
import { DesativarUsuarioUseCase } from '../../application/use-cases/usuarios/desativar-usuario.use-case.js';
import { ListarUsuariosUseCase } from '../../application/use-cases/usuarios/listar-usuarios.use-case.js';
import { PerfilUsuario } from '../../domain/enums.js';
import { Public, Roles } from '../auth/auth.decorators.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  AutenticacaoUsuarioBodyDto,
  AtualizarUsuarioBodyDto,
  CadastrarUsuarioBodyDto,
  ListarUsuariosQueryDto,
} from '../dtos/usuario.request.dto.js';
import { UsuarioResponseDto } from '../dtos/usuario.response.dto.js';
import {
  executarComErroDeDominio,
  mapearPaginaUsuarios,
} from './usuario-controller.helpers.js';

@ApiTags('Operadores')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
@Controller('operadores')
export class OperadoresController {
  constructor(
    private readonly authService: AuthService,
    private readonly cadastrarUsuarioUseCase: CadastrarUsuarioUseCase,
    private readonly listarUsuariosUseCase: ListarUsuariosUseCase,
    private readonly atualizarUsuarioUseCase: AtualizarUsuarioUseCase,
    private readonly desativarUsuarioUseCase: DesativarUsuarioUseCase,
  ) {}

  @Post()
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: UsuarioResponseDto })
  @ApiOperation({ summary: 'Cadastrar um operador' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({
    description: 'Apenas administradores podem cadastrar.',
  })
  async cadastrar(
    @Body() body: CadastrarUsuarioBodyDto,
  ): Promise<UsuarioResponseDto> {
    const usuario = await executarComErroDeDominio(
      this.cadastrarUsuarioUseCase.execute(body, PerfilUsuario.OPERADOR),
    );

    return UsuarioResponseDto.from(usuario);
  }

  @Get()
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar operadores paginados' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'Apenas administradores podem listar.' })
  async listar(@Query() query: ListarUsuariosQueryDto) {
    const resultado = await executarComErroDeDominio(
      this.listarUsuariosUseCase.execute({
        pagina: query.pagina,
        limite: query.limite,
        perfil: PerfilUsuario.OPERADOR,
        login: query.login,
      }),
    );

    return mapearPaginaUsuarios(resultado, query.pagina, query.limite);
  }

  @Put(':id')
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar dados de um operador' })
  @ApiNotFoundResponse({ description: 'Operador não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({
    description: 'Apenas administradores podem atualizar.',
  })
  async atualizar(
    @Param('id') id: string,
    @Body() body: AtualizarUsuarioBodyDto,
  ): Promise<UsuarioResponseDto> {
    const usuario = await executarComErroDeDominio(
      this.atualizarUsuarioUseCase.execute(id, PerfilUsuario.OPERADOR, body),
    );

    return UsuarioResponseDto.from(usuario);
  }

  @Delete(':id')
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desativar um operador' })
  @ApiNotFoundResponse({ description: 'Operador não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({
    description: 'Apenas administradores podem desativar.',
  })
  async desativar(@Param('id') id: string): Promise<void> {
    await executarComErroDeDominio(
      this.desativarUsuarioUseCase.execute(id, PerfilUsuario.OPERADOR),
    );
  }

  @Post('autenticacao')
  @Public()
  @ApiOperation({ summary: 'Autenticar um operador' })
  async autenticar(@Body() body: AutenticacaoUsuarioBodyDto) {
    return this.authService.autenticar(
      body.login,
      body.senha,
      PerfilUsuario.OPERADOR,
    );
  }
}
