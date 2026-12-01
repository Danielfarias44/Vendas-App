// Tipos do formulário de anúncio (tela Vender).
import type { Produto } from "@/types/produto";

/** Dados que o formulário gera; o id é criado pela API/banco ao publicar. */
export type NovoProduto = Omit<Produto, "id" | "avaliacao">;

export type Etapa = 1 | 2;

/** O que o usuário preencheu (preço ainda como texto digitado). */
export type DadosAnuncio = {
  fotos: string[]; // URIs; a primeira é a capa
  titulo: string;
  categoria: string;
  descricao: string;
  precoTexto: string;
};

/** Mensagem de erro por campo (null = sem erro). */
export type ErrosAnuncio = {
  fotos: string | null;
  titulo: string | null;
  categoria: string | null;
  descricao: string | null;
  preco: string | null;
};
