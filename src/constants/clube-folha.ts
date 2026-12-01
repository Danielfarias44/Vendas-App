// Regras do Clube Folha: valores de cada missão, cupons e textos fixos.
import type { Cupom } from "@/types/clube-folha";

export const FOLHAS_PERFIL = 20;
export const FOLHAS_PRIMEIRO_DESAPEGO = 30; // mesmo valor exibido em vender.tsx
export const FOLHAS_POR_COMPRA = 50;
export const MAX_COMPRAS_PREMIADAS = 2; // teto de +100 folhas em "Faça circular"
export const FOLHAS_AVALIACAO = 30;
export const FOLHAS_CONVITE = 40;
export const FOLHAS_REPARO = 20;

export const VALIDADE_CUPOM_DIAS = 30;

// Em ordem crescente de folhas.
export const CUPONS: Cupom[] = [
  { folhas: 100, desconto: 10, minimo: 80 },
  { folhas: 200, desconto: 20, minimo: 150 },
  { folhas: 250, desconto: 40, minimo: 250 },
];

export const PASSOS = [
  {
    titulo: "Cuide do seu ciclo",
    texto: "Complete missões de consumo consciente.",
  },
  {
    titulo: "Cultive suas folhas",
    texto: "Receba folhas quando a ação for validada.",
  },
  {
    titulo: "Colha um novo achado",
    texto: "Troque o saldo por cupons de desconto.",
  },
];

export const REGRAS = [
  "Folhas válidas por 12 meses. Cupons válidos por 30 dias após o resgate, não cumulativos e aplicáveis apenas ao valor das peças.",
  "Campanhas concedidas ou devolvidas não geram folhas. Limite de 5 por mês. Reparo: 1 envio aprovado por mês, sujeito a análise.",
];
