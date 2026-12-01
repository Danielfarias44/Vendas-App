// Histórico de pedidos. Salvo após o pagamento e listado no perfil.
import { obterBanco } from '@/database/db';
import type { Pedido } from '@/types/pedido';

export async function salvarPedido(pedido: Pedido): Promise<void> {
  try {
    const banco = obterBanco();
    await banco.runAsync(
      `INSERT OR REPLACE INTO pedidos
        (id, itens, total, forma_pagamento, status, criado_em)
       VALUES (?, ?, ?, ?, ?, ?)`,
      pedido.id,
      JSON.stringify(pedido.itens),
      pedido.total,
      pedido.formaPagamento,
      pedido.status,
      pedido.criadoEm,
    );
  } catch (erro) {
    console.error('Não foi possível salvar o pedido:', erro);
    throw new Error('Não foi possível salvar o pedido.');
  }
}

/** Confirma pedido, baixa o estoque único, consome o cupom e limpa a sacola atomicamente. */
export async function finalizarPedido(pedido: Pedido, resgateId?: string): Promise<void> {
  if (!pedido.itens.length || pedido.itens.some((item) => item.quantidade !== 1)) throw new Error('O pedido contém uma quantidade de peças inválida.');
  const banco = obterBanco();
  await banco.withTransactionAsync(async () => {
    for (const item of pedido.itens) {
      const id = item.produto.id;
      if (id < 0) {
        const anuncio = await banco.getFirstAsync<{ id: number }>('SELECT id FROM anuncios WHERE id = ?', -id);
        if (!anuncio) throw new Error(`“${item.produto.titulo}” não está mais disponível no catálogo.`);
      }
      await banco.runAsync('INSERT OR IGNORE INTO estoque_local (produto_id, disponivel) VALUES (?, 1)', id);
      const estoque = await banco.runAsync('UPDATE estoque_local SET disponivel = 0, pedido_id = ? WHERE produto_id = ? AND disponivel = 1', pedido.id, id);
      if (estoque.changes !== 1) throw new Error(`“${item.produto.titulo}” já foi vendida. Remova a peça da sacola para continuar.`);
    }

    await banco.runAsync(
      `INSERT INTO pedidos (id, itens, total, forma_pagamento, status, criado_em) VALUES (?, ?, ?, ?, ?, ?)`,
      pedido.id, JSON.stringify(pedido.itens), pedido.total, pedido.formaPagamento, pedido.status, pedido.criadoEm,
    );

    if (resgateId) {
      const linha = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM resgates WHERE id = ?', resgateId);
      if (!linha) throw new Error('O cupom não está mais disponível. Atualize a sacola e tente novamente.');
      const resgate = JSON.parse(linha.dados) as { usadoEm?: string; expiraEm?: string; minimo: number; desconto: number };
      const subtotal = pedido.itens.reduce((soma, item) => soma + item.produto.preco, 0);
      if (resgate.usadoEm || (resgate.expiraEm && Date.parse(resgate.expiraEm) <= Date.now()) || subtotal < resgate.minimo || pedido.desconto !== resgate.desconto) {
        throw new Error('O cupom não pode mais ser usado neste pedido. Atualize a sacola e tente novamente.');
      }
      await banco.runAsync('UPDATE resgates SET dados = ? WHERE id = ?', JSON.stringify({ ...resgate, usadoEm: pedido.criadoEm }), resgateId);
    }
    await banco.runAsync('DELETE FROM carrinho');
  });
}

export async function listarPedidos(): Promise<Pedido[]> {
  try {
    const banco = obterBanco();
    const linhas = await banco.getAllAsync<{
      id: string;
      itens: string;
      total: number;
      forma_pagamento: Pedido['formaPagamento'];
      status: Pedido['status'];
      criado_em: string;
    }>(
      `SELECT id, itens, total, forma_pagamento, status, criado_em
       FROM pedidos
       ORDER BY criado_em DESC`,
    );

    return linhas.map((linha) => ({
      id: linha.id,
      itens: JSON.parse(linha.itens) as Pedido['itens'],
      total: linha.total,
      formaPagamento: linha.forma_pagamento,
      status: linha.status,
      criadoEm: linha.criado_em,
    }));
  } catch (erro) {
    console.error('Não foi possível listar os pedidos:', erro);
    throw new Error('Não foi possível listar os pedidos.');
  }
}

export async function buscarPedido(id: string): Promise<Pedido | null> {
  try {
    const banco = obterBanco();
    const linha = await banco.getFirstAsync<{
      id: string;
      itens: string;
      total: number;
      forma_pagamento: Pedido['formaPagamento'];
      status: Pedido['status'];
      criado_em: string;
    }>(
      `SELECT id, itens, total, forma_pagamento, status, criado_em
       FROM pedidos
       WHERE id = ?`,
      id,
    );

    if (!linha) {
      return null;
    }

    return {
      id: linha.id,
      itens: JSON.parse(linha.itens) as Pedido['itens'],
      total: linha.total,
      formaPagamento: linha.forma_pagamento,
      status: linha.status,
      criadoEm: linha.criado_em,
    };
  } catch (erro) {
    console.error('Não foi possível buscar o pedido:', erro);
    throw new Error('Não foi possível buscar o pedido.');
  }
}
