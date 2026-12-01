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
