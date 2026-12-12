import { StatusCarga, UnidadeMedida } from '../../domain/enums.js';

export type RegistrarCargaInputDto = {
  codigoIdentificacao: string;
  produtoQuimicoId: string;
  quantidadeValor: number;
  quantidadeUnidade: UnidadeMedida;
  responsavelTecnicoId: string;
  origem: string;
  destino: string;
  dataEntrada: Date;
  grupoCompatibilidade: string;
  responsavelId?: string;
  autorizacaoSuperiorId?: string;
};

export type CargaQuimicaOutputDto = {
  id: string;
  codigoIdentificacao: string;
  produtoQuimicoId: string;
  quantidadeValor: number;
  quantidadeUnidade: UnidadeMedida;
  responsavelTecnicoId: string;
  origem: string;
  destino: string;
  dataEntrada: Date;
  grupoCompatibilidade: string;
  status: StatusCarga;
  autorizacaoSuperiorId?: string;
  dataCriacao: Date;
  dataAtualizacao: Date;
};

export type ValidarDocumentacaoInputDto = {
  cargaQuimicaId: string;
  documentoId: string;
};

export type AnexarDocumentoInputDto = {
  cargaQuimicaId: string;
  tipoDocumento: string;
  numeroReferencia: string;
  urlArquivo: string;
  dataEmissao: string;
  dataValidade: string;
  responsavelId?: string;
};

export type DocumentoCargaOutputDto = {
  id: string;
};

export type RealizarInspecaoInputDto = {
  cargaQuimicaId: string;
  id?: string;
  dataSolicitacao: Date;
  dataRealizacao: Date;
  inspetorId: string;
  resultado: 'PENDENTE' | 'APROVADO' | 'REPROVADO';
  observacoes?: string;
};

export type LiberarCargaInputDto = {
  cargaQuimicaId: string;
  justificativa: string;
  responsavelId: string;
};

export type BloquearCargaInputDto = {
  cargaQuimicaId: string;
  motivo: string;
  responsavelId: string;
};

export type AlterarStatusCargaInputDto = {
  cargaQuimicaId: string;
  responsavelId: string;
  motivo: string;
};

export type AtualizarStatusCargaInputDto = {
  cargaQuimicaId: string;
  status: StatusCarga;
  responsavelId: string;
  motivo: string;
};
