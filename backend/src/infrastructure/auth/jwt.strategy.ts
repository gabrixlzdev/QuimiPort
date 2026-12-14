import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PerfilUsuario } from '../../domain/enums.js';
import type { IUsuarioRepository } from '../../domain/repositories/iusuario.repository.interface.js';
import type { AuthTokenPayload } from '../../application/services/auth.service.js';

const PERFIS_VALIDOS = new Set<string>(Object.values(PerfilUsuario));

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Inject('IUsuarioRepository')
    private readonly usuarioRepository: IUsuarioRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: AuthTokenPayload): Promise<AuthTokenPayload> {
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.login !== 'string' ||
      typeof payload.perfil !== 'string' ||
      !PERFIS_VALIDOS.has(payload.perfil)
    ) {
      throw new UnauthorizedException('Token inválido.');
    }

    const usuario = await this.usuarioRepository.buscarPorId(payload.sub);

    if (
      !usuario ||
      !usuario.ativo ||
      usuario.login !== payload.login ||
      usuario.perfil !== payload.perfil
    ) {
      throw new UnauthorizedException('Token inválido.');
    }

    return {
      sub: usuario.id,
      login: usuario.login,
      perfil: usuario.perfil,
    };
  }
}
