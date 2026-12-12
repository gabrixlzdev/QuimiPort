import type {
  FiltrosListagemUsuarios,
  ResultadoPaginadoUsuarios,
  UsuarioComCredenciais,
  UsuarioParaSalvar,
  UsuarioPublico,
} from '../entities/usuario.entity.js';

export interface IUsuarioRepository {
  salvar(usuario: UsuarioParaSalvar): Promise<UsuarioPublico>;
  buscarPorId(id: string): Promise<UsuarioPublico | null>;
  buscarCredenciaisPorLogin(login: string): Promise<UsuarioComCredenciais | null>;
  listar(
    filtros: FiltrosListagemUsuarios,
  ): Promise<ResultadoPaginadoUsuarios>;
  desativar(id: string): Promise<boolean>;
}
