import type { PaginaProdutos, Produto } from '@/types/produto';
import { get } from './client';
import { ApiError } from './erros';
import { obterBanco } from '@/database/db';
import { estadoDoProduto } from '@/features/catalogo/estados';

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
    estado: estadoDoProduto(dto.id),
    thumbnail: dto.thumbnail,
    imagens: dto.images ?? [],
    avaliacao: dto.rating,
  };
}

async function anunciosDisponiveis(): Promise<Produto[]> {
  const linhas = await obterBanco().getAllAsync<{ id: number; dados: string; disponivel: number | null }>(
    'SELECT a.id, a.dados, e.disponivel FROM anuncios a LEFT JOIN estoque_local e ON e.produto_id = -a.id ORDER BY a.id DESC',
  );
  return linhas.filter((l) => l.disponivel !== 0).map((l) => ({ ...(JSON.parse(l.dados) as Omit<Produto, 'id'>), id: -l.id }));
}

async function filtrarVendidos(produtos: Produto[]): Promise<Produto[]> {
  if (!produtos.length) return produtos;
  const linhas = await obterBanco().getAllAsync<{ produto_id: number }>('SELECT produto_id FROM estoque_local WHERE disponivel = 0');
  const vendidos = new Set(linhas.map((l) => l.produto_id));
  return produtos.filter((p) => !vendidos.has(p.id));
}

async function listarLocaisPorPagina(skip: number, limite: number): Promise<Produto[]> {
  const linhas = await obterBanco().getAllAsync<{ id: number; dados: string }>(
    'SELECT a.id, a.dados FROM anuncios a LEFT JOIN estoque_local e ON e.produto_id = -a.id WHERE COALESCE(e.disponivel, 1) = 1 ORDER BY a.id DESC LIMIT ? OFFSET ?',
    limite, skip,
  );
  return linhas.map((l) => ({ ...(JSON.parse(l.dados) as Omit<Produto, 'id'>), id: -l.id }));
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
  const locais = await anunciosDisponiveis();
  const remotoTotal = metadados.reduce((soma, item) => soma + item.total, 0);
  const total = remotoTotal + locais.length;
  if (skip >= remotoTotal) {
    const produtos = await listarLocaisPorPagina(skip - remotoTotal, porPagina);
    const disponiveis = await filtrarVendidos(produtos);
    return { produtos: disponiveis, total, temMais: skip + disponiveis.length < total };
  }
  let cursor = 0;
  const fim = Math.min(remotoTotal, skip + porPagina);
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
  if (produtos.length < porPagina && skip + produtos.length >= remotoTotal) {
    produtos.push(...await listarLocaisPorPagina(Math.max(0, skip + produtos.length - remotoTotal), porPagina - produtos.length));
  }
  const disponiveis = await filtrarVendidos(produtos);
  return {
    produtos: disponiveis,
    total,
    temMais: skip + disponiveis.length < total,
  };
}

export async function buscarProduto(id: number): Promise<Produto> {
  if (Number.isInteger(id) && id < 0) {
    const linha = await obterBanco().getFirstAsync<{ dados: string }>('SELECT dados FROM anuncios WHERE id = ?', -id);
    if (!linha) throw new ApiError('Anúncio não encontrado.', 404, 'HTTP');
    const disponibilidade = await obterBanco().getFirstAsync<{ disponivel: number }>('SELECT disponivel FROM estoque_local WHERE produto_id = ?', id);
    if (disponibilidade?.disponivel === 0) throw new ApiError('Esta peça já foi vendida.', 404, 'HTTP');
    return { ...(JSON.parse(linha.dados) as Omit<Produto, 'id'>), id };
  }
  if (!Number.isFinite(id) || id <= 0) {
    throw new ApiError('ID de produto inválido.', 400, 'VALIDACAO');
  }

  try {
    const dto = await get<DummyProdutoDTO>(`/products/${id}`);
    const produto = converterProduto(dto);
    if (!CATEGORIAS_DE_MODA.has(produto.categoria)) {
      throw new ApiError('Produto não encontrado no catálogo de moda.', 404, 'HTTP');
    }
    return (await filtrarVendidos([produto]))[0] ?? (() => { throw new ApiError('Esta peça já foi vendida.', 404, 'HTTP'); })();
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

  const termoNormalizado = termoLimpo.toLocaleLowerCase();
  const locais = (await anunciosDisponiveis()).filter((p) => `${p.titulo} ${p.descricao} ${p.marca ?? ''} ${p.categoria}`.toLocaleLowerCase().includes(termoNormalizado));
  return filtrarVendidos([...filtrarModa(dados.products.map(converterProduto)), ...locais]);
}

export async function listarCategorias(): Promise<string[]> {
  return get<string[]>('/products/category-list');
}

export async function listarProdutosPorCategoria(categoria: string): Promise<Produto[]> {
  const slug = categoria.trim();
  if (!slug) {
    return [];
  }

  if (!CATEGORIAS_DE_MODA.has(slug)) return [];
  const dados = await get<DummyListaProdutosDTO>(
    `/products/category/${encodeURIComponent(slug)}`,
  );

  const locais = (await anunciosDisponiveis()).filter((p) => p.categoria === slug);
  return filtrarVendidos([...filtrarModa(dados.products.map(converterProduto)), ...locais]);
}
