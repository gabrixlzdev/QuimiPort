import {
  ConflitoError,
  DadosInvalidosError,
  RecursoNaoEncontradoError,
  RegraNegocioError,
} from './domain.error.js';

export class LoginUsuarioDuplicadoError extends ConflitoError {
  constructor() {
    super('Já existe um usuário com este login.');
  }
}

export class UsuarioNaoEncontradoError extends RecursoNaoEncontradoError {
  constructor() {
    super('Usuário não encontrado.');
  }
}

export class SenhaUsuarioInvalidaError extends DadosInvalidosError {
  constructor() {
    super('A senha não pode exceder 72 bytes.');
  }
}

export class UltimoAdministradorError extends RegraNegocioError {
  constructor() {
    super('Não é possível desativar o último administrador ativo.');
  }
}
