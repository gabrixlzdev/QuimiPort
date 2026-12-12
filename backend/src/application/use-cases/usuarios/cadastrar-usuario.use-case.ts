import { Inject, Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import type {
  UsuarioParaSalvar,
  UsuarioPublico,
} from '../../../domain/entities/usuario.entity.js';
import { PerfilUsuario } from '../../../domain/enums.js';
import {
  LoginUsuarioDuplicadoError,
  SenhaUsuarioInvalidaError,
} from '../../../domain/errors/usuario.errors.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';

export interface CadastrarUsuarioInput {
  nome: string;
  email: string;
  login: string;
  senha: string;
}

@Injectable()
export class CadastrarUsuarioUseCase {
  constructor(
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
  ) {}

  async execute(
    input: CadastrarUsuarioInput,
    perfil: PerfilUsuario,
  ): Promise<UsuarioPublico> {
    if (Buffer.byteLength(input.senha, 'utf8') > 72) {
      throw new SenhaUsuarioInvalidaError();
    }

    if (await this.usuarioRepository.buscarPorLogin(input.login)) {
      throw new LoginUsuarioDuplicadoError();
    }

    const usuario: UsuarioParaSalvar = {
      nome: input.nome.trim(),
      email: input.email.trim(),
      login: input.login,
      senhaHash: await bcrypt.hash(input.senha, 12),
      perfil,
    };

    return this.usuarioRepository.salvar(usuario);
  }
}
