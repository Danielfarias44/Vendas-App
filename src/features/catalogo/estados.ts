export const ESTADOS = ['Seminovo', 'Usado', 'Danificado'];

export function estadoDoProduto(id: number) {
  const posicao = id % ESTADOS.length;
  return ESTADOS[posicao];
}
