import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { IUsuarioRepository } from '../../domain/repositories/iusuario.repository.interface.js';
import { PerfilUsuario } from '../../domain/enums.js';
import type { Usuario } from '../../domain/entities/usuario.entity.js';

export interface AuthTokenPayload {
  sub: string;
  login: string;
  perfil: PerfilUsuario;
}

export interface AuthTokenResponse {
  accessToken: string;
  tokenType: 'Bearer';
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
    private readonly jwtService: JwtService,
  ) {}

  async validarCredenciais(
    login: string,
    senha: string,
    perfilEsperado?: PerfilUsuario,
  ): Promise<Usuario> {
    const usuario =
      await this.usuarioRepository.buscarCredenciaisPorLogin(login);
    const senhaValida = usuario
      ? await bcrypt.compare(senha, usuario.senhaHash)
      : false;

    if (
      !usuario ||
      !usuario.ativo ||
      !senhaValida ||
      (perfilEsperado !== undefined && usuario.perfil !== perfilEsperado)
    ) {
      throw new UnauthorizedException('Login ou senha inválidos.');
    }

    const { senhaHash: _senhaHash, ...usuarioAutenticado } = usuario;
    return usuarioAutenticado;
  }

  async autenticar(
    login: string,
    senha: string,
    perfilEsperado?: PerfilUsuario,
  ): Promise<AuthTokenResponse> {
    const usuario = await this.validarCredenciais(
      login,
      senha,
      perfilEsperado,
    );
    const payload: AuthTokenPayload = {
      sub: usuario.id,
      login: usuario.login,
      perfil: usuario.perfil,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
    };
  }
}
