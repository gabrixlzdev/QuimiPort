import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  normalizarLogin,
  type FiltrosListagemUsuarios,
  type ResultadoPaginadoUsuarios,
  type UsuarioComCredenciais,
  type UsuarioParaSalvar,
  type UsuarioPublico,
} from '../../../domain/entities/usuario.entity.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';
import { UsuarioOrmEntity } from '../entities/usuario.orm-entity.js';

@Injectable()
export class UsuarioRepository implements IUsuarioRepository {
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repository: Repository<UsuarioOrmEntity>,
  ) {}

  async salvar(usuario: UsuarioParaSalvar): Promise<UsuarioPublico> {
    const entity = this.repository.create({
      ...usuario,
      id: usuario.id ?? randomUUID(),
      login: normalizarLogin(usuario.login),
    });
    const savedEntity = await this.repository.save(entity);

    return this.toPublico(savedEntity);
  }

  async buscarPorId(id: string): Promise<UsuarioPublico | null> {
    const entity = await this.repository.findOne({ where: { id } });

    return entity ? this.toPublico(entity) : null;
  }

  async buscarCredenciaisPorLogin(
    login: string,
  ): Promise<UsuarioComCredenciais | null> {
    const entity = await this.repository
      .createQueryBuilder('usuario')
      .addSelect('usuario.senhaHash')
      .where('usuario.login = :login', {
        login: normalizarLogin(login),
      })
      .getOne();

    return entity ? this.toUsuario(entity) : null;
  }

  async listar(
    filtros: FiltrosListagemUsuarios,
  ): Promise<ResultadoPaginadoUsuarios> {
    const query = this.repository
      .createQueryBuilder('usuario')
      .orderBy('usuario.login', 'ASC')
      .skip((filtros.pagina - 1) * filtros.limite)
      .take(filtros.limite);

    if (filtros.login?.trim()) {
      query.andWhere('usuario.login ILIKE :login', {
        login: `%${normalizarLogin(filtros.login)}%`,
      });
    }

    const [entities, total] = await query.getManyAndCount();

    return {
      usuarios: entities.map((entity) => this.toPublico(entity)),
      total,
    };
  }

  async desativar(id: string): Promise<boolean> {
    const result = await this.repository.update({ id }, { ativo: false });

    return (result.affected ?? 0) > 0;
  }

  private toUsuario(entity: UsuarioOrmEntity): UsuarioComCredenciais {
    return {
      id: entity.id,
      nome: entity.nome,
      login: entity.login,
      email: entity.email,
      senhaHash: entity.senhaHash,
      perfil: entity.perfil,
      ativo: entity.ativo,
      dataCriacao: entity.dataCriacao,
      dataAtualizacao: entity.dataAtualizacao,
    };
  }

  private toPublico(entity: UsuarioOrmEntity): UsuarioPublico {
    const { senhaHash: _senhaHash, ...usuario } = this.toUsuario(entity);

    return usuario;
  }
}
