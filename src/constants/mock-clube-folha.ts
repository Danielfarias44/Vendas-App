// Dados de teste do Clube Folha. Com USAR_MOCK = true a tela reproduz o Figma (180 folhas).
// TODO: colocar false quando db.ts, pedidos e usuário estiverem reais.
import type { Progresso } from "@/types/clube-folha";

export const USAR_MOCK = true;

export const PROGRESSO_MOCK: Progresso = {
  perfilCompleto: true, // +20
  primeiroDesapego: true, // +30
  comprasConcluidas: 2, // +100
  avaliou: true, // +30
  convidou: false,
  enviouReparo: false,
};
