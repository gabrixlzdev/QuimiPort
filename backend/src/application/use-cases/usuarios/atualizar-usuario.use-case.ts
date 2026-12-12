import { Inject, Injectable } from '@nestjs/common';
import type {
  DadosAtualizacaoUsuario,
  UsuarioPublico,
} from '../../../domain/entities/usuario.entity.js';
import { PerfilUsuario } from '../../../domain/enums.js';
import { UsuarioNaoEncontradoError } from '../../../domain/errors/usuario.errors.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';

@Injectable()
export class AtualizarUsuarioUseCase {
  constructor(
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
  ) {}

  async execute(
    id: string,
    perfil: PerfilUsuario,
    dados: DadosAtualizacaoUsuario,
  ): Promise<UsuarioPublico> {
    const usuario = await this.usuarioRepository.atualizar(id, perfil, {
      nome: dados.nome.trim(),
      email: dados.email.trim(),
    });

    if (!usuario) {
      throw new UsuarioNaoEncontradoError();
    }

    return usuario;
  }
}
