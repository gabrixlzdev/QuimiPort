export type UserRole = 'ADMINISTRADOR' | 'OPERADOR' | 'DESPACHANTE'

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
