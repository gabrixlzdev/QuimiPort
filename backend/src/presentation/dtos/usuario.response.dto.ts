import { ApiProperty } from '@nestjs/swagger';
import type { UsuarioPublico } from '../../domain/entities/usuario.entity.js';
import { PerfilUsuario } from '../../domain/enums.js';

export class UsuarioResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  nome: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  login: string;

  @ApiProperty({ enum: PerfilUsuario })
  perfil: PerfilUsuario;

  @ApiProperty()
  ativo: boolean;

  @ApiProperty()
  dataCriacao: Date;

  @ApiProperty()
  dataAtualizacao: Date;

  static from(usuario: UsuarioPublico): UsuarioResponseDto {
    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      login: usuario.login,
      perfil: usuario.perfil,
      ativo: usuario.ativo,
      dataCriacao: usuario.dataCriacao,
      dataAtualizacao: usuario.dataAtualizacao,
    };
  }
}

export class UsuariosPaginadosResponseDto {
  @ApiProperty({ type: [UsuarioResponseDto] })
  usuarios: UsuarioResponseDto[];

  @ApiProperty()
  pagina: number;

  @ApiProperty()
  limite: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  totalPaginas: number;
}
