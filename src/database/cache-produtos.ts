import { obterBanco } from '@/database/db';
import type { Produto } from '@/types/produto';

export async function salvarProdutosNoCache(produtos: Produto[]): Promise<void> {
  if (produtos.length === 0) return;

  try {
    const banco = obterBanco();

    await banco.withExclusiveTransactionAsync(async (transacao) => {
      for (const produto of produtos) {
        await transacao.runAsync(
          'INSERT OR REPLACE INTO cache_produtos (id, dados) VALUES (?, ?)',
          produto.id,
          JSON.stringify(produto),
        );
      }
    });
  } catch (erro) {
    console.error('Não foi possível salvar os produtos no cache:', erro);
    throw new Error('Não foi possível salvar os produtos no cache.');
  }
}

export async function lerProdutosDoCache(): Promise<Produto[]> {
  try {
    const banco = obterBanco();
    const linhas = await banco.getAllAsync<{ id: number; dados: string }>(
      'SELECT id, dados FROM cache_produtos',
    );

    return linhas.map((linha) => JSON.parse(linha.dados) as Produto);
  } catch (erro) {
    console.error('Não foi possível ler os produtos do cache:', erro);
    throw new Error('Não foi possível ler os produtos do cache.');
  }
}
