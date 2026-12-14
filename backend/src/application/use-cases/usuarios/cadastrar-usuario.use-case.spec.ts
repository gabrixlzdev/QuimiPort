import bcrypt from 'bcrypt';
import { describe, expect, it } from 'vitest';
import type {
  UsuarioParaSalvar,
  UsuarioPublico,
} from '../../../domain/entities/usuario.entity.js';
import { PerfilUsuario } from '../../../domain/enums.js';
import { LoginUsuarioDuplicadoError } from '../../../domain/errors/usuario.errors.js';
import type { IUsuarioRepository } from '../../../domain/repositories/iusuario.repository.interface.js';
import { CadastrarUsuarioUseCase } from './cadastrar-usuario.use-case.js';

const usuarioBase: UsuarioPublico = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  nome: 'Operadora',
  login: 'operadora',
  email: 'operadora@example.test',
  perfil: PerfilUsuario.OPERADOR,
  ativo: true,
  dataCriacao: new Date('2026-01-01T00:00:00.000Z'),
  dataAtualizacao: new Date('2026-01-01T00:00:00.000Z'),
};

function criarRepositorio(
  usuarioExistente: UsuarioPublico | null,
  aoSalvar: (usuario: UsuarioParaSalvar) => Promise<UsuarioPublico>,
): IUsuarioRepository {
  return {
    salvar: aoSalvar,
    buscarPorId: async () => usuarioBase,
    buscarPorLogin: async () => usuarioExistente,
    buscarCredenciaisPorLogin: async () => null,
    listar: async () => ({ usuarios: [], total: 0 }),
    atualizar: async () => usuarioBase,
    desativar: async () => false,
    contarAtivosPorPerfil: async () => 1,
  };
}

describe('CadastrarUsuarioUseCase', () => {
  it('armazena hash da senha e retorna somente dados públicos', async () => {
    let dadosSalvos: UsuarioParaSalvar | undefined;
    const repository = criarRepositorio(null, async (usuario) => {
      dadosSalvos = usuario;
      return usuarioBase;
    });
    const useCase = new CadastrarUsuarioUseCase(repository);

    const resultado = await useCase.execute(
      {
        nome: 'Operadora',
        email: 'operadora@example.test',
        login: 'Operadora',
        senha: 'senha-segura-123',
      },
      PerfilUsuario.OPERADOR,
    );

    expect(dadosSalvos?.senhaHash).not.toBe('senha-segura-123');
    expect(
      await bcrypt.compare('senha-segura-123', dadosSalvos!.senhaHash),
    ).toBe(true);
    expect(resultado).not.toHaveProperty('senhaHash');
    expect(dadosSalvos?.perfil).toBe(PerfilUsuario.OPERADOR);
  });

  it('rejeita um login já cadastrado', async () => {
    const repository = criarRepositorio(usuarioBase, async () => usuarioBase);
    const useCase = new CadastrarUsuarioUseCase(repository);

    await expect(
      useCase.execute(
        {
          nome: 'Operadora',
          email: 'operadora@example.test',
          login: 'operadora',
          senha: 'senha-segura-123',
        },
        PerfilUsuario.OPERADOR,
      ),
    ).rejects.toBeInstanceOf(LoginUsuarioDuplicadoError);
  });
});
