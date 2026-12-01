import type { PaginaProdutos, Produto } from '@/types/produto';
import { get } from './client';
import { ApiError } from './erros';

interface DummyProdutoDTO {
  id: number;
  title: string;
  description: string;
  price: number;
  rating?: number;
  category: string;
  thumbnail: string;
  images: string[];
}

interface DummyListaProdutosDTO {
  products: DummyProdutoDTO[];
  total: number;
  skip: number;
  limit: number;
}

const CATEGORIAS_DE_MODA = new Set([
  'mens-shirts',
  'mens-shoes',
  'mens-watches',
  'sunglasses',
  'tops',
  'womens-bags',
  'womens-dresses',
  'womens-jewellery',
  'womens-shoes',
  'womens-watches',
]);

const FATOR_PRECO_BRECHO = 0.6;

function filtrarModa(produtos: Produto[]): Produto[] {
  return produtos.filter((produto) => CATEGORIAS_DE_MODA.has(produto.categoria));
}

function converterProduto(dto: DummyProdutoDTO): Produto {
  return {
    id: dto.id,
    titulo: dto.title,
    descricao: dto.description,
    preco: Math.round(dto.price * FATOR_PRECO_BRECHO * 100) / 100,
    categoria: dto.category,
    thumbnail: dto.thumbnail,
    imagens: dto.images ?? [],
    avaliacao: dto.rating,
  };
}

export async function listarProdutos(pagina: number, porPagina = 20): Promise<PaginaProdutos> {
  const paginaSegura = Math.max(1, Math.floor(pagina));
  const skip = (paginaSegura - 1) * porPagina;

  const categoriasApi = await get<string[]>('/products/category-list');
  const categorias = categoriasApi.filter((categoria) => CATEGORIAS_DE_MODA.has(categoria));
  const listas = await Promise.all(categorias.map(async (categoria) => {
    const resultado = await get<DummyListaProdutosDTO>(
      `/products/category/${encodeURIComponent(categoria)}?limit=100`,
    );
    return resultado.products.map(converterProduto);
  }));
  const catalogo = listas.flat();
  const produtos = catalogo.slice(skip, skip + porPagina);

  return {
    produtos,
    total: catalogo.length,
    temMais: skip + produtos.length < catalogo.length,
  };
}

export async function buscarProduto(id: number): Promise<Produto> {
  if (!Number.isFinite(id) || id <= 0) {
    throw new ApiError('ID de produto inválido.', 400, 'VALIDACAO');
  }

  try {
    const dto = await get<DummyProdutoDTO>(`/products/${id}`);
    const produto = converterProduto(dto);
    if (!CATEGORIAS_DE_MODA.has(produto.categoria)) {
      throw new ApiError('Produto não encontrado no catálogo de moda.', 404, 'HTTP');
    }
    return produto;
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      throw new ApiError('Produto não encontrado.', 404, 'HTTP');
    }
    throw erro;
  }
}

export async function buscarProdutos(termo: string): Promise<Produto[]> {
  const termoLimpo = termo.trim();
  if (!termoLimpo) {
    return [];
  }

  const dados = await get<DummyListaProdutosDTO>(
    `/products/search?q=${encodeURIComponent(termoLimpo)}`,
  );

  return filtrarModa(dados.products.map(converterProduto));
}

export async function listarCategorias(): Promise<string[]> {
  return get<string[]>('/products/category-list');
}

export async function listarProdutosPorCategoria(categoria: string): Promise<Produto[]> {
  const slug = categoria.trim();
  if (!slug) {
    return [];
  }

  const dados = await get<DummyListaProdutosDTO>(
    `/products/category/${encodeURIComponent(slug)}`,
  );

  return filtrarModa(dados.products.map(converterProduto));
}
