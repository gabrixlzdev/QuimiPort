import { apiClient } from './apiClient'
import type {
  AtualizarProdutoDto,
  CriarProdutoDto,
  ProdutoQuimico,
} from '../types'

export async function listarProdutos(): Promise<ProdutoQuimico[]> {
  const response = await apiClient.get<ProdutoQuimico[]>('/produtos-quimicos')

  return response.data
}

export async function obterProdutoPorId(
  id: string,
): Promise<ProdutoQuimico> {
  const response = await apiClient.get<ProdutoQuimico>(
    `/produtos-quimicos/${encodeURIComponent(id)}`,
  )

  return response.data
}

export async function cadastrarProduto(
  data: CriarProdutoDto,
): Promise<ProdutoQuimico> {
  const response = await apiClient.post<ProdutoQuimico>(
    '/produtos-quimicos',
    data,
  )

  return response.data
}

export async function atualizarProduto(
  id: string,
  data: AtualizarProdutoDto,
): Promise<ProdutoQuimico> {
  const response = await apiClient.put<ProdutoQuimico>(
    `/produtos-quimicos/${encodeURIComponent(id)}`,
    data,
  )

  return response.data
}

export async function inativarProduto(id: string): Promise<ProdutoQuimico> {
  const response = await apiClient.patch<ProdutoQuimico>(
    `/produtos-quimicos/${encodeURIComponent(id)}/inativar`,
  )

  return response.data
}
