// Tipos do Clube Folha (gamificação).
import type { Href } from "expo-router";

export type Cupom = {
  folhas: number; // custo em folhas
  desconto: number; // em reais
  minimo: number; // compra mínima em reais
};

/** Ações marcadas pelo app (ainda sem tabela/API própria). */
export type Marcos = {
  primeiroDesapego: boolean; // 1ª peça publicada e aprovada
  avaliou: boolean; // avaliou uma compra recebida
  convidou: boolean; // convite com 1ª compra entregue
  enviouReparo: boolean; // reparo aprovado
};

export type Progresso = Marcos & {
  perfilCompleto: boolean;
  comprasConcluidas: number;
};

/** O que acontece ao tocar no botão da missão (a tela é quem executa). */
export type AcaoMissao = { rotulo: string } & (
  | { tipo: "rota"; destino: Href }
  | { tipo: "convidar" }
  | { tipo: "em-breve"; mensagem: string }
);

export type Missao = {
  id: string;
  titulo: string;
  descricao: string;
  folhas: number;
  concluida: boolean;
  status?: string; // progresso parcial, ex.: "1 compra concluída"
  acao?: AcaoMissao;
};

/** Cupom já resgatado pelo usuário. */
export type Resgate = {
  id: string;
  codigo: string;
  desconto: number;
  minimo: number;
  folhas: number;
  criadoEm: string; // ISO date
  expiraEm: string; // ISO date
  usadoEm: string | null; // ISO date em que foi abatido num pedido (null = ainda disponível)
};

/** Resultado de tentar aplicar um código de cupom ao carrinho. */
export type ResultadoCupom =
  | { ok: true; resgate: Resgate }
  | { ok: false; motivo: string };
