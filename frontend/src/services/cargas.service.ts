import { apiClient } from './apiClient'
import type {
  AtualizarStatusCargaDto,
  CargaQuimica,
  CriarCargaDto,
  StatusCarga,
} from '../types'

export async function listarCargas(): Promise<CargaQuimica[]> {
  const response = await apiClient.get<CargaQuimica[]>('/cargas')

  return response.data
}

export async function obterCargaPorId(id: string): Promise<CargaQuimica> {
  const response = await apiClient.get<CargaQuimica>(
    `/cargas/${encodeURIComponent(id)}`,
  )

  return response.data
}

export async function registrarCarga(
  data: CriarCargaDto,
): Promise<CargaQuimica> {
  const response = await apiClient.post<CargaQuimica>('/cargas', data)

  return response.data
}

export async function atualizarStatusCarga(
  id: string,
  status: StatusCarga,
  motivo: string,
): Promise<{ mensagem: string }> {
  const data: AtualizarStatusCargaDto = { status, motivo }
  const response = await apiClient.patch<{ mensagem: string }>(
    `/cargas/${encodeURIComponent(id)}/status`,
    data,
  )

  return response.data
}
