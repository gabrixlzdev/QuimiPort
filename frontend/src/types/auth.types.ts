export type PerfilUsuario = 'ADMINISTRADOR' | 'OPERADOR' | 'DESPACHANTE'

export type UserRole = PerfilUsuario

export interface LoginCredentialsDto {
  login: string
  senha: string
}

export interface LoginResponseDto {
  accessToken: string
  tokenType?: string
}

export interface JwtPayload {
  sub: string
  login: string
  perfil: PerfilUsuario
  iat: number
  exp: number
}

export interface UserSession {
  id: string
  login: string
  perfil: PerfilUsuario
}

export interface AuthUser {
  id?: string
  name?: string
  email?: string
  role: UserRole
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken?: string
  access_token?: string
  token?: string
  user?: AuthUser
}
