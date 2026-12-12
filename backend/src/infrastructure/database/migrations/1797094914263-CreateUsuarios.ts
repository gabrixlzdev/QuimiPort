import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsuarios1797094914263 implements MigrationInterface {
  name = 'CreateUsuarios1797094914263';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "usuarios" (
        "id" uuid NOT NULL,
        "nome" varchar NOT NULL,
        "login" varchar NOT NULL,
        "email" varchar NOT NULL,
        "senha_hash" varchar NOT NULL,
        "perfil" varchar(20) NOT NULL,
        "ativo" boolean NOT NULL DEFAULT true,
        "data_criacao" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "data_atualizacao" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "PK_usuarios_id" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_usuarios_perfil"
          CHECK ("perfil" IN ('ADMINISTRADOR', 'OPERADOR', 'DESPACHANTE')),
        CONSTRAINT "CHK_usuarios_login_normalizado"
          CHECK ("login" = lower(btrim("login")))
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_usuarios_login" ON "usuarios" ("login")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "usuarios"');
  }
}
