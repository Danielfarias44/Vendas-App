// Persistência do Clube Folha: marcos e cupons resgatados em SQLite.
import { obterBanco } from "@/database/db";
import type { Marcos, Resgate } from "@/types/clube-folha";

export async function carregarMarcos(): Promise<Marcos> {
  const banco = obterBanco();
  const linha = await banco.getFirstAsync<{ dados: string }>("SELECT dados FROM clube_marcos WHERE id = 1");
  return linha ? JSON.parse(linha.dados) as Marcos : { primeiroDesapego: false, avaliou: false };
}

export async function salvarMarcos(marcos: Marcos): Promise<void> {
  const banco = obterBanco();
  await banco.runAsync("INSERT OR REPLACE INTO clube_marcos (id, dados) VALUES (1, ?)", JSON.stringify(marcos));
}

export async function listarResgates(): Promise<Resgate[]> {
  const banco = obterBanco();
  const linhas = await banco.getAllAsync<{ dados: string }>("SELECT dados FROM resgates ORDER BY rowid DESC");
  return linhas.map((linha) => JSON.parse(linha.dados) as Resgate);
}

export async function salvarResgate(resgate: Resgate): Promise<void> {
  const banco = obterBanco();
  await banco.runAsync("INSERT OR REPLACE INTO resgates (id, dados) VALUES (?, ?)", resgate.id, JSON.stringify(resgate));
}

/** Marca o cupom como usado (chamado quando o pedido é pago). */
export async function marcarResgateUsado(
  id: string,
  quando: Date = new Date(),
): Promise<void> {
  const banco = obterBanco();
  const linha = await banco.getFirstAsync<{ dados: string }>("SELECT dados FROM resgates WHERE id = ?", id);
  if (!linha) return;
  const resgate = JSON.parse(linha.dados) as Resgate;
  await banco.runAsync("UPDATE resgates SET dados = ? WHERE id = ?", JSON.stringify({ ...resgate, usadoEm: quando.toISOString() }), id);
}
