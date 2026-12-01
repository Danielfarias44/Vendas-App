// Rascunhos de anúncio. Usado na tela Vender ("Salvar rascunho").
// TODO: criar a tabela "rascunhos" em db.ts e trocar os stubs por SQL.
import type { DadosAnuncio } from "@/types/anuncio";

export async function salvarRascunho(_dados: DadosAnuncio): Promise<void> {}

export async function carregarRascunho(): Promise<DadosAnuncio | null> {
  return null;
}
