export type StatusCarga =
  | 'REGISTRADA'
  | 'EM_ANALISE'
  | 'EM_INSPECAO'
  | 'LIBERADA'
  | 'BLOQUEADA'
  | 'EM_MOVIMENTACAO'
  | 'FINALIZADA'
  | 'CANCELADA'

export type UnidadeMedida =
  | 'TONELADAS'
  | 'QUILOGRAMAS'
  | 'LITROS'
  | 'METROS_CUBICOS'

export interface CargaQuimica {
  id: string
  codigoIdentificacao: string
  produtoQuimicoId: string
  quantidadeValor: number
  quantidadeUnidade: UnidadeMedida
  responsavelTecnicoId: string
  origem: string
  destino: string
  dataEntrada: string
  grupoCompatibilidade: string
  status: StatusCarga
  autorizacaoSuperiorId?: string
  dataCriacao: string
  dataAtualizacao: string
}

export interface CriarCargaDto {
  codigoIdentificacao: string
  produtoQuimicoId: string
  quantidadeValor: number
  quantidadeUnidade: UnidadeMedida
  responsavelTecnicoId: string
  origem: string
  destino: string
  dataEntrada: string
  grupoCompatibilidade: string
  autorizacaoSuperiorId?: string
}

export interface AtualizarStatusCargaDto {
  status: StatusCarga
  motivo: string
}

export type FiltrosCargaDto = Record<string, never>
