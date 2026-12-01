// Regras do anúncio em funções puras (sem React, sem banco, sem rede): fáceis de testar.
import { MAX_MB } from "@/constants/vender";
import type { DadosAnuncio, ErrosAnuncio, NovoProduto } from "@/types/anuncio";
import { CATEGORIAS } from '@/features/catalogo/categorias';

export const brl = (valor: number) =>
  `R$ ${valor
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

/** Converte o texto digitado ("1.234,50" ou "1234.50") em número. */
export function lerPreco(texto: string): number {
  const limpo = texto.replace(/[^\d.,]/g, "");
  const normal = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;
  const n = Number(normal);
  return Number.isFinite(n) ? n : 0;
}

export function validarAnuncio(d: DadosAnuncio): ErrosAnuncio {
  return {
    fotos: d.fotos.length === 0 ? "Adicione pelo menos 1 foto." : null,
    titulo: d.titulo.trim().length < 3 ? "Dê um título para o anúncio." : null,
    categoria: !d.categoria ? "Escolha uma categoria." : null,
    descricao:
      d.descricao.trim().length < 10
        ? "Conte um pouco mais sobre a peça."
        : null,
    preco:
      lerPreco(d.precoTexto) <= 0 ? "Informe um preço maior que zero." : null,
  };
}

export const anuncioValido = (erros: ErrosAnuncio) =>
  Object.values(erros).every((e) => e === null);

export function montarProduto(d: DadosAnuncio): NovoProduto {
  return {
    titulo: d.titulo.trim(),
    descricao: d.descricao.trim(),
    preco: lerPreco(d.precoTexto),
    categoria: CATEGORIAS.find((c) => c.nome === d.categoria)?.slug ?? d.categoria,
    thumbnail: d.fotos[0],
    imagens: d.fotos,
  };
}

/** Separa as fotos dentro do limite de tamanho das que passaram dele. */
export function filtrarFotos(assets: { uri: string; fileSize?: number }[]) {
  const validas = assets.filter(
    (a) => !a.fileSize || a.fileSize <= MAX_MB * 1024 * 1024,
  );
  return {
    uris: validas.map((a) => a.uri),
    recusadas: assets.length - validas.length,
  };
}
