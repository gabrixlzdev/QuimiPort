import { Inject, Injectable } from '@nestjs/common';
import type {
  FiltrosListagemUsuarios,
  ResultadoPaginadoUsuarios,
} from '../../../domain/entities/usuario.entity.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';

@Injectable()
export class ListarUsuariosUseCase {
  constructor(
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
  ) {}

  execute(
    filtros: FiltrosListagemUsuarios,
  ): Promise<ResultadoPaginadoUsuarios> {
    return this.usuarioRepository.listar(filtros);
  }
}
