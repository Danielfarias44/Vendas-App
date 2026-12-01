import type { FormaPagamento } from "@/types/pedido";

export type ResultadoPagamento = {
  sucesso: boolean;
  mensagem: string;
  codigo?: string;
};

// Confirma a etapa local do checkout acadêmico; não processa uma cobrança real.
export async function processarPagamento(
  forma: FormaPagamento,
  valor: number,
): Promise<ResultadoPagamento> {
  if (valor <= 0)
    return { sucesso: false, mensagem: "Valor do pedido inválido." };
  return {
    sucesso: true,
    mensagem: "Pedido registrado neste dispositivo. Nenhuma cobrança foi feita.",
    codigo: `LOCAL-${forma.toUpperCase()}-${Date.now()}`,
  };
}
