export const CATEGORIAS = [
  { nome: 'Blusas', slug: 'tops' },
  { nome: 'Vestidos', slug: 'womens-dresses' },
  { nome: 'Camisas', slug: 'mens-shirts' },
  { nome: 'Bolsas', slug: 'womens-bags' },
  { nome: 'Calçados femininos', slug: 'womens-shoes' },
  { nome: 'Calçados masculinos', slug: 'mens-shoes' },
  { nome: 'Óculos', slug: 'sunglasses' },
  { nome: 'Joias', slug: 'womens-jewellery' },
  { nome: 'Relógios femininos', slug: 'womens-watches' },
  { nome: 'Relógios masculinos', slug: 'mens-watches' },
];

export function nomeDaCategoria(slug: string) {
  const encontrada = CATEGORIAS.find((categoria) => categoria.slug === slug);
  return encontrada ? encontrada.nome : slug;
}