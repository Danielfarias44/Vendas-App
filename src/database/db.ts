import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let banco: SQLiteDatabase | null = null;
let inicializacao: Promise<void> | null = null;

export function obterBanco(): SQLiteDatabase {
  if (!banco) {
    throw new Error('O banco de dados ainda não foi iniciado.');
  }
  return banco;
}

export async function iniciarBanco(): Promise<void> {
  if (inicializacao) return inicializacao;
  inicializacao = (async () => {
    let conexao: SQLiteDatabase | null = banco;
    try {
      conexao ??= await openDatabaseAsync('vendas.db');
      await conexao.execAsync(`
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

      CREATE TABLE IF NOT EXISTS preferencias_usuario (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        dados TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clube_marcos (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        dados TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS resgates (
        id TEXT PRIMARY KEY,
        dados TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS anuncios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dados TEXT NOT NULL,
        criado_em TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS estoque_local (
        produto_id INTEGER PRIMARY KEY,
        disponivel INTEGER NOT NULL DEFAULT 1,
        pedido_id TEXT
      );

      CREATE TABLE IF NOT EXISTS rascunhos (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        dados TEXT NOT NULL
      );

      UPDATE carrinho SET quantidade = 1;
    `);
      banco = conexao;
    } catch (erro) {
      banco = null;
      inicializacao = null;
      console.error('Não foi possível iniciar o banco de dados:', erro);
      const detalhe = erro instanceof Error ? erro.message : String(erro);
      throw new Error(`Não foi possível iniciar o banco de dados: ${detalhe}`);
    }
  })();
  return inicializacao;
}
