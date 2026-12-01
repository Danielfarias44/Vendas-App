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
  brand?: string;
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
let categoriasModaCache: Promise<{ categoria: string; total: number }[]> | null = null;
let categoriasApiCache: Promise<string[]> | null = null;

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
    marca: dto.brand,
    thumbnail: dto.thumbnail,
    imagens: dto.images ?? [],
    avaliacao: dto.rating,
  };
}

export async function listarProdutos(pagina: number, porPagina = 20): Promise<PaginaProdutos> {
  const paginaSegura = Math.max(1, Math.floor(pagina));
  const skip = (paginaSegura - 1) * porPagina;

  categoriasApiCache ??= get<string[]>('/products/category-list').catch((erro) => { categoriasApiCache = null; throw erro; });
  const categoriasApi = await categoriasApiCache;
  const categorias = categoriasApi.filter((categoria) => CATEGORIAS_DE_MODA.has(categoria));
  categoriasModaCache ??= Promise.all(categorias.map(async (categoria) => {
    const resultado = await get<DummyListaProdutosDTO>(`/products/category/${encodeURIComponent(categoria)}?limit=1`);
    return { categoria, total: resultado.total };
  })).catch((erro) => { categoriasModaCache = null; throw erro; });
  const metadados = await categoriasModaCache;
  const total = metadados.reduce((soma, item) => soma + item.total, 0);
  let cursor = 0;
  const fim = Math.min(total, skip + porPagina);
  const faixas: { categoria: string; quantidade: number; inicio: number }[] = [];

  // Traduz a página global em pequenos intervalos por categoria e só busca os produtos pedidos.
  for (const meta of metadados) {
    const categoriaInicio = cursor;
    const categoriaFim = cursor + meta.total;
    cursor = categoriaFim;
    const inicio = Math.max(skip, categoriaInicio);
    const final = Math.min(fim, categoriaFim);
    if (inicio >= final) continue;
    const localSkip = inicio - categoriaInicio;
    faixas.push({
      categoria: meta.categoria,
      quantidade: final - inicio,
      inicio: localSkip,
    });
  }

  const paginas = await Promise.all(
    faixas.map(({ categoria, quantidade, inicio }) =>
      get<DummyListaProdutosDTO>(
        `/products/category/${encodeURIComponent(categoria)}?limit=${quantidade}&skip=${inicio}`,
      ),
    ),
  );
  const produtos = paginas.flatMap((pagina) =>
    pagina.products.map(converterProduto),
  );

  // Total exato por categoria para calcular temMais sem carregar as demais listas.
  return {
    produtos,
    total,
    temMais: skip + produtos.length < total,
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
