// CRUD do carrinho (persistido para não perder ao fechar o app).
import { obterBanco } from '@/database/db';
import type { ItemCarrinho } from '@/types/carrinho';
import type { Produto } from '@/types/produto';

export async function listarItens(): Promise<ItemCarrinho[]> {
  try {
    const banco = obterBanco();
    const linhas = await banco.getAllAsync<{
      produto_id: number;
      quantidade: number;
      dados: string;
    }>('SELECT produto_id, quantidade, dados FROM carrinho');

    const ids = linhas.map((linha) => linha.produto_id);
    const indisponiveis = ids.length ? await banco.getAllAsync<{ produto_id: number }>(
      `SELECT produto_id FROM estoque_local WHERE disponivel = 0 AND produto_id IN (${ids.map(() => '?').join(',')})`, ...ids,
    ) : [];
    const vendidos = new Set(indisponiveis.map((linha) => linha.produto_id));
    const itens = linhas.filter((linha) => !vendidos.has(linha.produto_id)).map((linha) => ({
      produto: JSON.parse(linha.dados) as Produto,
      quantidade: linha.quantidade,
    }));
    if (vendidos.size) await banco.runAsync(`DELETE FROM carrinho WHERE produto_id IN (${[...vendidos].map(() => '?').join(',')})`, ...vendidos);
    return itens;
  } catch (erro) {
    console.error('Não foi possível listar os itens do carrinho:', erro);
    throw new Error('Não foi possível listar os itens do carrinho.');
  }
}

export async function adicionarItem(produto: Produto, quantidade = 1): Promise<void> {
  try {
    const banco = obterBanco();
    await banco.runAsync(
      'INSERT OR REPLACE INTO carrinho (produto_id, quantidade, dados) VALUES (?, ?, ?)',
      produto.id,
      1,
      JSON.stringify(produto),
    );
  } catch (erro) {
    console.error('Não foi possível adicionar o produto ao carrinho:', erro);
    throw new Error('Não foi possível adicionar o produto ao carrinho.');
  }
}

export async function alterarQuantidade(produtoId: number, quantidade: number): Promise<void> {
  try {
    const banco = obterBanco();
    if (quantidade <= 0) {
      await banco.runAsync('DELETE FROM carrinho WHERE produto_id = ?', produtoId);
      return;
    }
    await banco.runAsync(
      'UPDATE carrinho SET quantidade = ? WHERE produto_id = ?',
      1,
      produtoId,
    );
  } catch (erro) {
    console.error('Não foi possível alterar a quantidade do produto:', erro);
    throw new Error('Não foi possível alterar a quantidade do produto.');
  }
}

export async function removerItem(produtoId: number): Promise<void> {
  try {
    const banco = obterBanco();
    await banco.runAsync('DELETE FROM carrinho WHERE produto_id = ?', produtoId);
  } catch (erro) {
    console.error('Não foi possível remover o produto do carrinho:', erro);
    throw new Error('Não foi possível remover o produto do carrinho.');
  }
}

export async function limparCarrinho(): Promise<void> {
  try {
    const banco = obterBanco();
    await banco.runAsync('DELETE FROM carrinho');
  } catch (erro) {
    console.error('Não foi possível limpar o carrinho:', erro);
    throw new Error('Não foi possível limpar o carrinho.');
  }
}
