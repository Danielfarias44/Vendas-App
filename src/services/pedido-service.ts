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

/** Pedido pago. TODO: o id real deve vir do backend/banco. */
export function criarPedido(dados: DadosPedido, agora = new Date()): Pedido {
  const comCupom = dados.desconto > 0;
  return {
    id: String(agora.getTime()),
    itens: dados.itens,
    total: dados.total,
    formaPagamento: dados.formaPagamento,
    status: "pago",
    criadoEm: agora.toISOString(),
    frete: dados.frete,
    desconto: comCupom ? dados.desconto : undefined,
    cupomCodigo: comCupom ? dados.cupomCodigo : undefined,
  };
}
