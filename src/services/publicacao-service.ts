// Publicação em catálogo local de demonstração: não existe API de vendedores.
import type { NovoProduto } from "@/types/anuncio";
import { obterBanco } from '@/database/db';
import type { Produto } from '@/types/produto';
import { carregarMarcos, salvarMarcos } from '@/database/clube-folha-repository';

export async function publicarProduto(produto: NovoProduto): Promise<Produto> {
  const banco = obterBanco();
  let publicado!: Produto;
  await banco.withTransactionAsync(async () => {
    const result = await banco.runAsync('INSERT INTO anuncios (dados, criado_em) VALUES (?, ?)', JSON.stringify(produto), new Date().toISOString());
    publicado = { ...produto, id: -result.lastInsertRowId };
    await banco.runAsync('INSERT INTO estoque_local (produto_id, disponivel) VALUES (?, 1)', publicado.id);
  });
  const marcos = await carregarMarcos();
  if (!marcos.primeiroDesapego) await salvarMarcos({ ...marcos, primeiroDesapego: true });
  return publicado;
}
