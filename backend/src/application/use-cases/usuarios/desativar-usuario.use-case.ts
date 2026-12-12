import { Inject, Injectable } from '@nestjs/common';
import { PerfilUsuario } from '../../../domain/enums.js';
import {
  UltimoAdministradorError,
  UsuarioNaoEncontradoError,
} from '../../../domain/errors/usuario.errors.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';

@Injectable()
export class DesativarUsuarioUseCase {
  constructor(
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
  ) {}

  async execute(id: string, perfil: PerfilUsuario): Promise<void> {
    const usuario = await this.usuarioRepository.buscarPorId(id);

    if (!usuario || usuario.perfil !== perfil || !usuario.ativo) {
      throw new UsuarioNaoEncontradoError();
    }

    if (
      perfil === PerfilUsuario.ADMINISTRADOR &&
      (await this.usuarioRepository.contarAtivosPorPerfil(perfil)) <= 1
    ) {
      throw new UltimoAdministradorError();
    }

    const desativado = await this.usuarioRepository.desativar(id, perfil);

    if (!desativado) {
      throw new UsuarioNaoEncontradoError();
    }
  }
}
