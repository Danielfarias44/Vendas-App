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

    return linhas.map((linha) => ({
      produto: JSON.parse(linha.dados) as Produto,
      quantidade: linha.quantidade,
    }));
  } catch (erro) {
    console.error('Não foi possível listar os itens do carrinho:', erro);
    throw new Error('Não foi possível listar os itens do carrinho.');
  }
}

export async function adicionarItem(produto: Produto, quantidade = 1): Promise<void> {
  try {
    const banco = obterBanco();
    const itemExistente = await banco.getFirstAsync<{ quantidade: number }>(
      'SELECT quantidade FROM carrinho WHERE produto_id = ?',
      produto.id,
    );
    const quantidadeTotal = (itemExistente?.quantidade ?? 0) + quantidade;

    await banco.runAsync(
      'INSERT OR REPLACE INTO carrinho (produto_id, quantidade, dados) VALUES (?, ?, ?)',
      produto.id,
      quantidadeTotal,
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
    await banco.runAsync(
      'UPDATE carrinho SET quantidade = ? WHERE produto_id = ?',
      quantidade,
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
