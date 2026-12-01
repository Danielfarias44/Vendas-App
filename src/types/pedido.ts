// Pedido finalizado.
import type { ItemCarrinho } from "./carrinho";

export type FormaPagamento = "pix" | "cartao" | "boleto";
export type StatusPedido = "pendente" | "pago" | "concluido" | "falhou";

export type Pedido = {
  id: string;
  itens: ItemCarrinho[];
  total: number; // valor final pago (já com frete e desconto)
  formaPagamento: FormaPagamento;
  status: StatusPedido;
  criadoEm: string; // ISO date
  frete?: number;
  desconto?: number; // abatido por cupom do Clube Folha
  cupomCodigo?: string;
};
