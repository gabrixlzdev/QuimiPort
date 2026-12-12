import { PerfilUsuario } from '../enums.js';

export interface Usuario {
  id: string;
  nome: string;
  login: string;
  email: string;
  perfil: PerfilUsuario;
  ativo: boolean;
  dataCriacao: Date;
  dataAtualizacao: Date;
}

export interface UsuarioComCredenciais extends Usuario {
  senhaHash: string;
}

export type UsuarioPublico = Usuario;

export type UsuarioParaSalvar = Pick<
  UsuarioComCredenciais,
  'nome' | 'login' | 'email' | 'senhaHash' | 'perfil'
> & {
  id?: string;
  ativo?: boolean;
};

export interface FiltrosListagemUsuarios {
  pagina: number;
  limite: number;
  perfil: PerfilUsuario;
  login?: string;
}

export interface DadosAtualizacaoUsuario {
  nome: string;
  email: string;
}

export interface ResultadoPaginadoUsuarios {
  usuarios: UsuarioPublico[];
  total: number;
}

export function normalizarLogin(login: string): string {
  return login.trim().toLowerCase();
}
