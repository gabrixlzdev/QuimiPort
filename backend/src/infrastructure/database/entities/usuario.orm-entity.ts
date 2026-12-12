import {
  BeforeInsert,
  BeforeUpdate,
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PerfilUsuario } from '../../../domain/enums.js';
import { normalizarLogin } from '../../../domain/entities/usuario.entity.js';

@Entity('usuarios')
@Index('UQ_usuarios_login', ['login'], { unique: true })
@Check(
  'CHK_usuarios_perfil',
  `"perfil" IN ('ADMINISTRADOR', 'OPERADOR', 'DESPACHANTE')`,
)
@Check('CHK_usuarios_login_normalizado', `"login" = lower(btrim("login"))`)
export class UsuarioOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'varchar' })
  nome: string;

  @Column({ type: 'varchar' })
  login: string;

  @Column({ type: 'varchar' })
  email: string;

  @Column({ name: 'senha_hash', type: 'varchar', select: false })
  senhaHash: string;

  @Column({ type: 'varchar', length: 20 })
  perfil: PerfilUsuario;

  @Column({ type: 'boolean', default: true })
  ativo: boolean;

  @CreateDateColumn({
    name: 'data_criacao',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  dataCriacao: Date;

  @UpdateDateColumn({
    name: 'data_atualizacao',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  dataAtualizacao: Date;

  @BeforeInsert()
  @BeforeUpdate()
  normalizarLogin(): void {
    this.login = normalizarLogin(this.login);
  }
}
