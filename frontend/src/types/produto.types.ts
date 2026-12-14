export interface ProdutoQuimico {
  id: string
  nome: string
  descricao: string
  grupoCompatibilidade: string
  classeRisco: string
  subclasse: string
  numeroONU: string
  grupoEmbalagem: string
  ativo: boolean
  dataCadastro: string
  dataAtualizacao: string
}

export interface CriarProdutoDto {
  nome: string
  descricao: string
  grupoCompatibilidade: string
  classeRisco: string
  subclasse: string
  numeroONU: string
  grupoEmbalagem: string
}

export interface AtualizarProdutoDto {
  nome: string
  descricao: string
  grupoCompatibilidade: string
  classeRisco: string
  subclasse: string
  numeroONU: string
  grupoEmbalagem: string
}
