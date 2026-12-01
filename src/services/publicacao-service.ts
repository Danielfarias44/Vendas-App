// Publicação do anúncio na API de produtos (integração externa, no padrão de services/pagamento.ts).
import type { NovoProduto } from "@/types/anuncio";
import { obterBanco } from '@/database/db';
import { carregarMarcos, salvarMarcos } from '@/database/clube-folha-repository';

export async function publicarProduto(produto: NovoProduto): Promise<void> {
  const banco = obterBanco();
  await banco.runAsync('INSERT INTO anuncios (dados, criado_em) VALUES (?, ?)', JSON.stringify(produto), new Date().toISOString());
  const marcos = await carregarMarcos();
  if (!marcos.primeiroDesapego) await salvarMarcos({ ...marcos, primeiroDesapego: true });
}
