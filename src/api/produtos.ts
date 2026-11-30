// Endpoints de produtos. Converte o formato da API para o tipo Produto.
import type { PaginaProdutos, Produto } from '@/types/produto';
import { get } from './client';
import { ApiError } from './erros';

// Formato bruto retornado pela DummyJSON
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

function converterProduto(dto: DummyProdutoDTO): Produto {
  return {
    id: dto.id,
    titulo: dto.title,
    descricao: dto.description,
    preco: dto.price,
    categoria: dto.category,
    thumbnail: dto.thumbnail,
    imagens: dto.images ?? [],
    avaliacao: dto.rating,
  };
}

// 1. Listagem paginada (usada no lazy loading / scroll infinito da tela inicial)
export async function listarProdutos(pagina: number, porPagina = 20): Promise<PaginaProdutos> {
  const paginaSegura = Math.max(1, Math.floor(pagina));
  const skip = (paginaSegura - 1) * porPagina;

  const dados = await get<DummyListaProdutosDTO>(
    `/products?limit=${porPagina}&skip=${skip}`,
  );

  const produtos = dados.products.map(converterProduto);

  return {
    produtos,
    total: dados.total,
    temMais: skip + produtos.length < dados.total,
  };
}

// 2. Detalhes de um produto específico
export async function buscarProduto(id: number): Promise<Produto> {
  if (!Number.isFinite(id) || id <= 0) {
    throw new ApiError('ID de produto inválido.', 400, 'VALIDACAO');
  }

  try {
    const dto = await get<DummyProdutoDTO>(`/products/${id}`);
    return converterProduto(dto);
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      throw new ApiError('Produto não encontrado.', 404, 'HTTP');
    }
    throw erro;
  }
}

// 3. Busca por termo (barra de busca)
export async function buscarProdutos(termo: string): Promise<Produto[]> {
  const termoLimpo = termo.trim();
  if (!termoLimpo) {
    return [];
  }

  const dados = await get<DummyListaProdutosDTO>(
    `/products/search?q=${encodeURIComponent(termoLimpo)}`,
  );

  return dados.products.map(converterProduto);
}

// 4. Lista de categorias para o filtro da tela inicial
export async function listarCategorias(): Promise<string[]> {
  return get<string[]>('/products/category-list');
}

// 5. Produtos filtrados por categoria selecionada
export async function listarProdutosPorCategoria(categoria: string): Promise<Produto[]> {
  const slug = categoria.trim();
  if (!slug) {
    return [];
  }

  const dados = await get<DummyListaProdutosDTO>(
    `/products/category/${encodeURIComponent(slug)}`,
  );

  return dados.products.map(converterProduto);
}