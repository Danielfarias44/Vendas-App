// Monta o Pedido final. Fica fora do componente porque gera id e data (funções impuras).
import type { ItemCarrinho } from "@/types/carrinho";
import type { FormaPagamento, Pedido } from "@/types/pedido";

type DadosPedido = {
  itens: ItemCarrinho[];
  total: number; // valor final pago (com frete e desconto)
  formaPagamento: FormaPagamento;
  frete: number;
  desconto: number; // 0 se não houve cupom
  cupomCodigo?: string;
};

/** Cria um pedido local para registro no SQLite. */
export function criarPedido(dados: DadosPedido, agora = new Date()): Pedido {
  if (!dados.itens.length || dados.itens.some((item) => item.quantidade !== 1)) {
    throw new Error('O pedido precisa conter peças únicas válidas.');
  }
  if (!Number.isFinite(dados.total) || dados.total <= 0 || dados.desconto < 0 || dados.frete < 0) {
    throw new Error('Os valores do pedido são inválidos.');
  }
  const comCupom = dados.desconto > 0;
  return {
    id: `${agora.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    itens: dados.itens,
    total: dados.total,
    formaPagamento: dados.formaPagamento,
    status: "concluido",
    criadoEm: agora.toISOString(),
    frete: dados.frete,
    desconto: comCupom ? dados.desconto : undefined,
    cupomCodigo: comCupom ? dados.cupomCodigo : undefined,
  };
}
