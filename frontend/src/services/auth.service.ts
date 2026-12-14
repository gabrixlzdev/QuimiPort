import { apiClient } from './apiClient'
import type { LoginCredentialsDto, LoginResponseDto } from '../types'

export async function loginOperador(
  credentials: LoginCredentialsDto,
): Promise<LoginResponseDto> {
  const response = await apiClient.post<LoginResponseDto>(
    '/operadores/autenticacao',
    credentials,
  )

  return response.data
}

export async function loginDespachante(
  credentials: LoginCredentialsDto,
): Promise<LoginResponseDto> {
  const response = await apiClient.post<LoginResponseDto>(
    '/despachantes/autenticacao',
    credentials,
  )

  return response.data
}
