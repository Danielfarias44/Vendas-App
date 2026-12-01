import type { EnderecoCep } from "@/api";

export const Extra = {
  painel: "#E8E3D6",
  linha: "#DDD8CB",
  mudo: "#6B7068",
  branco: "#FBFAF6",
  erro: "#9A3B2E",
};

export const brl = (valor: number) =>
  `R$ ${valor
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

export const formatarCep = (digitos: string) =>
  `${digitos.slice(0, 5)}-${digitos.slice(5)}`;

export const rotuloCategoria = (categoria: string) =>
  categoria.replace(/-/g, " ");

/** Procura um CEP dentro do texto livre do endereço do usuário. */
export function extrairCep(texto?: string): string | null {
  const achado = texto?.match(/\b(\d{5})-?(\d{3})\b/);
  return achado ? achado[1] + achado[2] : null;
}

export type ResultadoCep = {
  cep: string;
  endereco: EnderecoCep | null;
  erro: string | null;
};
