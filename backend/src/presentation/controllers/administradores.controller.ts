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
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from '../../application/services/auth.service.js';
import { AtualizarUsuarioUseCase } from '../../application/use-cases/usuarios/atualizar-usuario.use-case.js';
import { DesativarUsuarioUseCase } from '../../application/use-cases/usuarios/desativar-usuario.use-case.js';
import { ListarUsuariosUseCase } from '../../application/use-cases/usuarios/listar-usuarios.use-case.js';
import { PerfilUsuario } from '../../domain/enums.js';
import {
  AtualizarUsuarioBodyDto,
  AutenticacaoUsuarioBodyDto,
  PaginacaoUsuariosQueryDto,
} from '../dtos/usuario.request.dto.js';
import { UsuarioResponseDto } from '../dtos/usuario.response.dto.js';
import {
  executarComErroDeDominio,
  mapearPaginaUsuarios,
} from './usuario-controller.helpers.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Public, Roles } from '../auth/auth.decorators.js';

@ApiTags('Administradores')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
@Controller('administradores')
export class AdministradoresController {
  constructor(
    private readonly listarUsuariosUseCase: ListarUsuariosUseCase,
    private readonly atualizarUsuarioUseCase: AtualizarUsuarioUseCase,
    private readonly desativarUsuarioUseCase: DesativarUsuarioUseCase,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar administradores paginados' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'Apenas administradores podem listar.' })
  async listar(@Query() query: PaginacaoUsuariosQueryDto) {
    const resultado = await executarComErroDeDominio(
      this.listarUsuariosUseCase.execute({
        pagina: query.pagina,
        limite: query.limite,
        perfil: PerfilUsuario.ADMINISTRADOR,
      }),
    );

    return mapearPaginaUsuarios(resultado, query.pagina, query.limite);
  }

  @Put(':id')
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar dados de um administrador' })
  @ApiNotFoundResponse({ description: 'Administrador não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({
    description: 'Apenas administradores podem atualizar.',
  })
  async atualizar(
    @Param('id') id: string,
    @Body() body: AtualizarUsuarioBodyDto,
  ): Promise<UsuarioResponseDto> {
    const usuario = await executarComErroDeDominio(
      this.atualizarUsuarioUseCase.execute(
        id,
        PerfilUsuario.ADMINISTRADOR,
        body,
      ),
    );

    return UsuarioResponseDto.from(usuario);
  }

  @Delete(':id')
  @Roles(PerfilUsuario.ADMINISTRADOR)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desativar um administrador' })
  @ApiNotFoundResponse({ description: 'Administrador não encontrado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({
    description: 'Apenas administradores podem desativar.',
  })
  async desativar(@Param('id') id: string): Promise<void> {
    await executarComErroDeDominio(
      this.desativarUsuarioUseCase.execute(id, PerfilUsuario.ADMINISTRADOR),
    );
  }

  @Post('autenticacao')
  @Public()
  @ApiOperation({ summary: 'Autenticar um administrador' })
  async autenticar(@Body() body: AutenticacaoUsuarioBodyDto) {
    return this.authService.autenticar(
      body.login,
      body.senha,
      PerfilUsuario.ADMINISTRADOR,
    );
  }
}
