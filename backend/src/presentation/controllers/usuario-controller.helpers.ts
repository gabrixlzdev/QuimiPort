import { DomainError } from '../../domain/errors/domain.error.js';
import type { ResultadoPaginadoUsuarios } from '../../domain/entities/usuario.entity.js';
import {
  UsuarioResponseDto,
  UsuariosPaginadosResponseDto,
} from '../dtos/usuario.response.dto.js';
import { toHttpException } from '../errors/domain-error-http.mapper.js';

export async function executarComErroDeDominio<T>(
  operacao: Promise<T>,
): Promise<T> {
  try {
    return await operacao;
  } catch (error) {
    if (error instanceof DomainError) {
      throw toHttpException(error);
    }

    throw error;
  }
}

export function mapearPaginaUsuarios(
  resultado: ResultadoPaginadoUsuarios,
  pagina: number,
  limite: number,
): UsuariosPaginadosResponseDto {
  return {
    usuarios: resultado.usuarios.map(UsuarioResponseDto.from),
    pagina,
    limite,
    total: resultado.total,
    totalPaginas: Math.ceil(resultado.total / limite),
  };
}
