// Persistência do Clube Folha: marcos concluídos e cupons resgatados.
// TODO: criar as tabelas "clube_marcos" e "resgates" em db.ts e trocar os stubs por SQL.
import type { Marcos, Resgate } from "@/types/clube-folha";

// Em memória até existir o banco (some ao fechar o app).
let resgates: Resgate[] = [];

export async function carregarMarcos(): Promise<Marcos> {
  // TODO: ler do banco/API. Hoje nenhuma dessas ações existe no app.
  return {
    primeiroDesapego: false,
    avaliou: false,
    convidou: false,
    enviouReparo: false,
  };
}

export async function listarResgates(): Promise<Resgate[]> {
  return [...resgates];
}

export async function salvarResgate(resgate: Resgate): Promise<void> {
  resgates = [resgate, ...resgates];
}

/** Marca o cupom como usado (chamado quando o pedido é pago). */
export async function marcarResgateUsado(
  id: string,
  quando: Date = new Date(),
): Promise<void> {
  resgates = resgates.map((r) =>
    r.id === id ? { ...r, usadoEm: quando.toISOString() } : r,
  );
}
