// Rascunhos de anúncio. Usado na tela Vender ("Salvar rascunho").
// Rascunho persistido na tabela rascunhos do SQLite.
import type { DadosAnuncio } from "@/types/anuncio";
import { obterBanco } from '@/database/db';

export async function salvarRascunho(dados: DadosAnuncio): Promise<void> {
  const banco = obterBanco();
  await banco.runAsync('INSERT OR REPLACE INTO rascunhos (id, dados) VALUES (1, ?)', JSON.stringify(dados));
}

export async function carregarRascunho(): Promise<DadosAnuncio | null> {
  const banco = obterBanco();
  const linha = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM rascunhos WHERE id = 1');
  return linha ? JSON.parse(linha.dados) as DadosAnuncio : null;
}

export async function limparRascunho(): Promise<void> {
  await obterBanco().runAsync('DELETE FROM rascunhos WHERE id = 1');
}
