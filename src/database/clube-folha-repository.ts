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

export async function resgatarCupomAtomico(resgate: Resgate, folhasNecessarias: number): Promise<void> {
  const banco = obterBanco();
  await banco.withTransactionAsync(async () => {
    const linha = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM clube_marcos WHERE id = 1');
    const marcos = linha ? JSON.parse(linha.dados) as Marcos : { primeiroDesapego: false, avaliou: false };
    const perfil = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM preferencias_usuario WHERE id = 1');
    const usuario = perfil ? JSON.parse(perfil.dados) as { nome?: string; email?: string; endereco?: string } : null;
    const pedidos = await banco.getAllAsync<{ status: string }>("SELECT status FROM pedidos WHERE status IN ('pago', 'concluido')");
    const folhasGanhas = (usuario?.nome?.trim() && usuario?.email?.trim() && usuario?.endereco?.trim() ? 20 : 0)
      + (marcos.primeiroDesapego ? 30 : 0)
      + Math.min(pedidos.length, 2) * 50
      + (marcos.avaliou ? 30 : 0);
    const resgates = await banco.getAllAsync<{ dados: string }>('SELECT dados FROM resgates');
    const folhasGastas = resgates.reduce((soma, item) => soma + (JSON.parse(item.dados) as Resgate).folhas, 0);
    if (folhasGanhas - folhasGastas < folhasNecessarias) throw new Error('Saldo de folhas insuficiente.');
    await banco.runAsync('INSERT INTO resgates (id, dados) VALUES (?, ?)', resgate.id, JSON.stringify(resgate));
  });
}

export async function marcarAvaliacaoSeHouverPedido(): Promise<void> {
  const banco = obterBanco();
  await banco.withTransactionAsync(async () => {
    const elegivel = await banco.getFirstAsync<{ total: number }>("SELECT COUNT(*) AS total FROM pedidos WHERE status IN ('pago', 'concluido')");
    if (!elegivel?.total) throw new Error('Registre um pedido de demonstração antes de avaliar.');
    const linha = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM clube_marcos WHERE id = 1');
    const marcos = linha ? JSON.parse(linha.dados) as Marcos : { primeiroDesapego: false, avaliou: false };
    await banco.runAsync('INSERT OR REPLACE INTO clube_marcos (id, dados) VALUES (1, ?)', JSON.stringify({ ...marcos, avaliou: true }));
  });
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
