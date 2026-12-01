// Publicação em catálogo local de demonstração: não existe API de vendedores.
import type { NovoProduto } from "@/types/anuncio";
import { obterBanco } from '@/database/db';
import type { Produto } from '@/types/produto';
import { limparRascunho } from '@/database/rascunhos.repository';

export async function publicarProduto(produto: NovoProduto): Promise<Produto> {
  const banco = obterBanco();
  let publicado!: Produto;
  await banco.withTransactionAsync(async () => {
    const result = await banco.runAsync('INSERT INTO anuncios (dados, criado_em) VALUES (?, ?)', JSON.stringify(produto), new Date().toISOString());
    publicado = { ...produto, id: -result.lastInsertRowId };
    await banco.runAsync('INSERT INTO estoque_local (produto_id, disponivel) VALUES (?, 1)', publicado.id);
    const linhaMarcos = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM clube_marcos WHERE id = 1');
    const marcos = linhaMarcos ? JSON.parse(linhaMarcos.dados) as { primeiroDesapego: boolean; avaliou: boolean } : { primeiroDesapego: false, avaliou: false };
    if (!marcos.primeiroDesapego) {
      await banco.runAsync('INSERT OR REPLACE INTO clube_marcos (id, dados) VALUES (1, ?)', JSON.stringify({ ...marcos, primeiroDesapego: true }));
    }
    await limparRascunho();
  });
  return publicado;
}
