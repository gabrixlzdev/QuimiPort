import { ConfigService } from '@nestjs/config';
import { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AuthService } from '../src/application/services/auth.service.js';
import { AtualizarUsuarioUseCase } from '../src/application/use-cases/usuarios/atualizar-usuario.use-case.js';
import { CadastrarUsuarioUseCase } from '../src/application/use-cases/usuarios/cadastrar-usuario.use-case.js';
import { DesativarUsuarioUseCase } from '../src/application/use-cases/usuarios/desativar-usuario.use-case.js';
import { ListarUsuariosUseCase } from '../src/application/use-cases/usuarios/listar-usuarios.use-case.js';
import { AtualizarStatusCargaUseCase } from '../src/application/use-cases/cargas/atualizar-status-carga.use-case.js';
import { AnexarDocumentoUseCase } from '../src/application/use-cases/cargas/anexar-documento.use-case.js';
import { BloquearCargaUseCase } from '../src/application/use-cases/cargas/bloquear-carga.use-case.js';
import { BuscarCargaUseCase } from '../src/application/use-cases/cargas/buscar-carga.use-case.js';
import { CancelarCargaUseCase } from '../src/application/use-cases/cargas/cancelar-carga.use-case.js';
import { ConcluirMovimentacaoUseCase } from '../src/application/use-cases/cargas/concluir-movimentacao.use-case.js';
import { IniciarMovimentacaoUseCase } from '../src/application/use-cases/cargas/iniciar-movimentacao.use-case.js';
import { LiberarCargaUseCase } from '../src/application/use-cases/cargas/liberar-carga.use-case.js';
import { ListarCargasUseCase } from '../src/application/use-cases/cargas/listar-cargas.use-case.js';
import { RegistrarCargaUseCase } from '../src/application/use-cases/cargas/registrar-carga.use-case.js';
import { ValidarDocumentacaoUseCase } from '../src/application/use-cases/cargas/validar-documentacao.use-case.js';
import { RealizarInspecaoUseCase } from '../src/application/use-cases/inspecoes/realizar-inspecao.use-case.js';
import { CadastrarProdutoUseCase } from '../src/application/use-cases/produtos/cadastrar-produto.use-case.js';
import { AtualizarProdutoUseCase } from '../src/application/use-cases/produtos/atualizar-produto.use-case.js';
import { BuscarProdutoUseCase } from '../src/application/use-cases/produtos/buscar-produto.use-case.js';
import { InativarProdutoUseCase } from '../src/application/use-cases/produtos/inativar-produto.use-case.js';
import { ListarProdutosUseCase } from '../src/application/use-cases/produtos/listar-produtos.use-case.js';
import {
  normalizarLogin,
  type UsuarioComCredenciais,
} from '../src/domain/entities/usuario.entity.js';
import { PerfilUsuario } from '../src/domain/enums.js';
import type { IUsuarioRepository } from '../src/domain/repositories/iusuario.repository.interface.js';
import { JwtStrategy } from '../src/infrastructure/auth/jwt.strategy.js';
import { AdministradoresController } from '../src/presentation/controllers/administradores.controller.js';
import { CargasController } from '../src/presentation/controllers/cargas.controller.js';
import { DespachantesController } from '../src/presentation/controllers/despachantes.controller.js';
import { OperadoresController } from '../src/presentation/controllers/operadores.controller.js';
import { ProdutosController } from '../src/presentation/controllers/produtos.controller.js';
import { JwtAuthGuard } from '../src/presentation/auth/jwt-auth.guard.js';
import { RolesGuard } from '../src/presentation/auth/roles.guard.js';

const JWT_SECRET = 'test-only-secret-that-is-long-enough-for-jwt';
const operatorPassword = 'operator-password-123';
const dispatcherPassword = 'dispatcher-password-123';
const adminPassword = 'admin-password-123';

const mockUseCases = [
  AtualizarStatusCargaUseCase,
  AnexarDocumentoUseCase,
  BloquearCargaUseCase,
  BuscarCargaUseCase,
  CancelarCargaUseCase,
  ConcluirMovimentacaoUseCase,
  IniciarMovimentacaoUseCase,
  LiberarCargaUseCase,
  ListarCargasUseCase,
  RegistrarCargaUseCase,
  ValidarDocumentacaoUseCase,
  RealizarInspecaoUseCase,
  CadastrarProdutoUseCase,
  AtualizarProdutoUseCase,
  BuscarProdutoUseCase,
  InativarProdutoUseCase,
  ListarProdutosUseCase,
  AtualizarUsuarioUseCase,
  CadastrarUsuarioUseCase,
  DesativarUsuarioUseCase,
  ListarUsuariosUseCase,
];

describe('Autenticação e RBAC (HTTP)', () => {
  let app: INestApplication;
  let operator: UsuarioComCredenciais;
  let dispatcher: UsuarioComCredenciais;
  let admin: UsuarioComCredenciais;

  beforeAll(async () => {
    const [operatorHash, dispatcherHash, adminHash] = await Promise.all([
      bcrypt.hash(operatorPassword, 4),
      bcrypt.hash(dispatcherPassword, 4),
      bcrypt.hash(adminPassword, 4),
    ]);
    const now = new Date();
    operator = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      nome: 'Operador de teste',
      login: 'operador',
      email: 'operador@example.test',
      senhaHash: operatorHash,
      perfil: PerfilUsuario.OPERADOR,
      ativo: true,
      dataCriacao: now,
      dataAtualizacao: now,
    };
    dispatcher = {
      ...operator,
      id: '550e8400-e29b-41d4-a716-446655440002',
      nome: 'Despachante de teste',
      login: 'despachante',
      email: 'despachante@example.test',
      senhaHash: dispatcherHash,
      perfil: PerfilUsuario.DESPACHANTE,
    };
    admin = {
      ...operator,
      id: '550e8400-e29b-41d4-a716-446655440003',
      nome: 'Administrador de teste',
      login: 'administrador',
      email: 'administrador@example.test',
      senhaHash: adminHash,
      perfil: PerfilUsuario.ADMINISTRADOR,
    };

    const users = [operator, dispatcher, admin];
    const usuarioRepository = {
      buscarCredenciaisPorLogin: async (login: string) =>
        users.find((user) => user.login === normalizarLogin(login)) ?? null,
      buscarPorId: async (id: string) => {
        const user = users.find((candidate) => candidate.id === id);
        if (!user) return null;
        const { senhaHash: _senhaHash, ...publicUser } = user;
        return publicUser;
      },
    } as IUsuarioRepository;

    const moduleRef = await Test.createTestingModule({
      imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({ secret: JWT_SECRET }),
      ],
      controllers: [
        AdministradoresController,
        OperadoresController,
        DespachantesController,
        ProdutosController,
        CargasController,
      ],
      providers: [
        AuthService,
        JwtStrategy,
        JwtAuthGuard,
        RolesGuard,
        {
          provide: 'IUsuarioRepository',
          useValue: usuarioRepository,
        },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => JWT_SECRET },
        },
        ...mockUseCases.map((useCase) => ({
          provide: useCase,
          useValue: { execute: async () => undefined },
        })),
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows login with valid credentials and rejects invalid credentials', async () => {
    const validLogin = await request(app.getHttpServer())
      .post('/operadores/autenticacao')
      .send({ login: 'operador', senha: operatorPassword })
      .expect(201);

    expect(validLogin.body).toMatchObject({
      tokenType: 'Bearer',
      accessToken: expect.any(String),
    });

    await request(app.getHttpServer())
      .post('/operadores/autenticacao')
      .send({ login: 'operador', senha: 'wrong-password' })
      .expect(401);
  });

  it('allows an administrador to log in only through the administradores route', async () => {
    const server = app.getHttpServer();

    const validLogin = await request(server)
      .post('/administradores/autenticacao')
      .send({ login: admin.login, senha: adminPassword })
      .expect(201);

    expect(validLogin.body).toMatchObject({
      tokenType: 'Bearer',
      accessToken: expect.any(String),
    });

    await request(server)
      .post('/operadores/autenticacao')
      .send({ login: admin.login, senha: adminPassword })
      .expect(401);
    await request(server)
      .post('/administradores/autenticacao')
      .send({ login: operator.login, senha: operatorPassword })
      .expect(401);
  });

  it('returns 401 for protected requests without a token', async () => {
    await request(app.getHttpServer()).get('/produtos-quimicos').expect(401);
    await request(app.getHttpServer()).post('/cargas').send({}).expect(401);
  });

  it('returns 403 when a despachante attempts to write products or cargos', async () => {
    const login = await request(app.getHttpServer())
      .post('/despachantes/autenticacao')
      .send({ login: dispatcher.login, senha: dispatcherPassword })
      .expect(201);
    const authorization = `Bearer ${login.body.accessToken}`;
    const server = app.getHttpServer();

    await request(server)
      .post('/produtos-quimicos')
      .set('Authorization', authorization)
      .send({})
      .expect(403);
    await request(server)
      .put('/produtos-quimicos/PRQ-test')
      .set('Authorization', authorization)
      .send({})
      .expect(403);
    await request(server)
      .post('/cargas')
      .set('Authorization', authorization)
      .send({})
      .expect(403);
    await request(server)
      .patch('/cargas/CRQ-test/status')
      .set('Authorization', authorization)
      .send({ status: 'CANCELADA', motivo: 'teste' })
      .expect(403);
  });
});
