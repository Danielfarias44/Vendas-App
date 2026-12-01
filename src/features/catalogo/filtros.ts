import type { Produto } from '@/types/produto';

export type FaixaPreco = {
  id: string;
  nome: string;
  minimo: number;
  maximo: number;
};

export const FAIXAS_DE_PRECO: FaixaPreco[] = [
  { id: 'ate-30', nome: 'Até R$ 30', minimo: 0, maximo: 30 },
  { id: '30-a-100', nome: 'R$ 30 a 100', minimo: 30, maximo: 100 },
  { id: 'acima-100', nome: 'Acima de R$ 100', minimo: 100, maximo: Infinity },
];

export type Filtros = {
  faixaPreco: FaixaPreco | null;
  estado: string | null;
};

export const SEM_FILTROS: Filtros = { faixaPreco: null, estado: null };

export function temFiltroAtivo(filtros: Filtros) {
  return filtros.faixaPreco !== null || filtros.estado !== null;
}

export function filtrarProdutos(produtos: Produto[], filtros: Filtros) {
  const { faixaPreco, estado } = filtros;
  if (!temFiltroAtivo(filtros)) return produtos;

  return produtos.filter((produto) => {
    if (faixaPreco && (produto.preco < faixaPreco.minimo || produto.preco >= faixaPreco.maximo)) {
      return false;
    }
    if (estado && produto.estado !== estado) return false;
    return true;
  });
}
