import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let banco: SQLiteDatabase | null = null;

export function obterBanco(): SQLiteDatabase {
  if (!banco) {
    throw new Error('O banco de dados ainda não foi iniciado.');
  }
  return banco;
}

export async function iniciarBanco(): Promise<void> {
  try {
    if (!banco) {
      banco = await openDatabaseAsync('vendas.db');
    }

    await banco.execAsync(`
      CREATE TABLE IF NOT EXISTS carrinho (
        produto_id INTEGER PRIMARY KEY,
        quantidade INTEGER NOT NULL,
        dados TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS favoritos (
        produto_id INTEGER PRIMARY KEY,
        dados TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS pedidos (
        id TEXT PRIMARY KEY,
        itens TEXT NOT NULL,
        total REAL NOT NULL,
        forma_pagamento TEXT NOT NULL,
        status TEXT NOT NULL,
        criado_em TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS cache_produtos (
        id INTEGER PRIMARY KEY,
        dados TEXT NOT NULL
      );
    `);
  } catch (erro) {
    console.error('Não foi possível iniciar o banco de dados:', erro);
    throw new Error('Não foi possível iniciar o banco de dados.');
  }
}
