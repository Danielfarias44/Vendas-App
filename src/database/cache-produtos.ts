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

    const produtos = linhas.map((linha) => JSON.parse(linha.dados) as Produto);
    const vendidos = await banco.getAllAsync<{ produto_id: number }>('SELECT produto_id FROM estoque_local WHERE disponivel = 0');
    const idsVendidos = new Set(vendidos.map((linha) => linha.produto_id));
    return produtos.filter((produto) => !idsVendidos.has(produto.id));
  } catch (erro) {
    console.error('Não foi possível ler os produtos do cache:', erro);
    throw new Error('Não foi possível ler os produtos do cache.');
  }
}
