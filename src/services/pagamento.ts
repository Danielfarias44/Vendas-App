import type { FormaPagamento } from "@/types/pedido";

export type ResultadoPagamento = {
  sucesso: boolean;
  mensagem: string;
  codigo?: string;
};

// SIMULADO: aprova qualquer valor positivo para permitir testar o fluxo do checkout.
// TODO: trocar pelo gateway real (Pix, cartão, boleto). A assinatura pode continuar igual.
export async function processarPagamento(
  forma: FormaPagamento,
  valor: number,
): Promise<ResultadoPagamento> {
  await new Promise((r) => setTimeout(r, 800));
  if (valor <= 0)
    return { sucesso: false, mensagem: "Valor do pedido inválido." };
  return {
    sucesso: true,
    mensagem: "Pagamento aprovado (simulado).",
    codigo: `SIM-${forma.toUpperCase()}-${Date.now()}`,
  };
}
