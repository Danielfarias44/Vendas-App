import { obterBanco } from '@/database/db';
import type { Produto } from '@/types/produto';

export async function listarFavoritos(): Promise<Produto[]> {
  try {
    const banco = obterBanco();
    const linhas = await banco.getAllAsync<{ produto_id: number; dados: string }>(
      'SELECT f.produto_id, f.dados FROM favoritos f LEFT JOIN estoque_local e ON e.produto_id = f.produto_id WHERE COALESCE(e.disponivel, 1) = 1',
    );

    return linhas.map((linha) => JSON.parse(linha.dados) as Produto);
  } catch (erro) {
    console.error('Não foi possível listar os favoritos:', erro);
    throw new Error('Não foi possível listar os favoritos.');
  }
}

export async function alternarFavorito(produto: Produto): Promise<boolean> {
  // retorna true se vc favoritou o produto
  try {
    const banco = obterBanco();
    const favorito = await banco.getFirstAsync<{ produto_id: number }>(
      'SELECT produto_id FROM favoritos WHERE produto_id = ?',
      produto.id,
    );

    if (favorito) {
      await banco.runAsync(
        'DELETE FROM favoritos WHERE produto_id = ?',
        produto.id,
      );
      return false;
    }

    await banco.runAsync(
      'INSERT OR REPLACE INTO favoritos (produto_id, dados) VALUES (?, ?)',
      produto.id,
      JSON.stringify(produto),
    );
    return true;
  } catch (erro) {
    console.error('Não foi possível atualizar o favorito:', erro);
    throw new Error('Não foi possível atualizar o favorito.');
  }
}

export async function ehFavorito(produtoId: number): Promise<boolean> {
  try {
    const banco = obterBanco();
    const favorito = await banco.getFirstAsync<{ produto_id: number }>(
      'SELECT produto_id FROM favoritos WHERE produto_id = ?',
      produtoId,
    );

    return favorito !== null;
  } catch (erro) {
    console.error('Não foi possível verificar o favorito:', erro);
    throw new Error('Não foi possível verificar o favorito.');
  }
}
