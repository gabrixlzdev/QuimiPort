import type {
  FiltrosListagemUsuarios,
  ResultadoPaginadoUsuarios,
  DadosAtualizacaoUsuario,
  UsuarioComCredenciais,
  UsuarioParaSalvar,
  UsuarioPublico,
} from '../entities/usuario.entity.js';

export interface IUsuarioRepository {
  salvar(usuario: UsuarioParaSalvar): Promise<UsuarioPublico>;
  buscarPorId(id: string): Promise<UsuarioPublico | null>;
  buscarPorLogin(login: string): Promise<UsuarioPublico | null>;
  buscarCredenciaisPorLogin(
    login: string,
  ): Promise<UsuarioComCredenciais | null>;
  listar(filtros: FiltrosListagemUsuarios): Promise<ResultadoPaginadoUsuarios>;
  atualizar(
    id: string,
    perfil: UsuarioPublico['perfil'],
    dados: DadosAtualizacaoUsuario,
  ): Promise<UsuarioPublico | null>;
  desativar(id: string, perfil: UsuarioPublico['perfil']): Promise<boolean>;
  contarAtivosPorPerfil(perfil: UsuarioPublico['perfil']): Promise<number>;
}
