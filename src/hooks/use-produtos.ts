import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { mensagemDeErroApi } from '@/api/erros';
import { buscarProdutos, listarProdutos } from '@/api/produtos';
import { lerProdutosDoCache, salvarProdutosNoCache } from '@/database/cache-produtos';
import type { Produto } from '@/types/produto';

const PRODUTOS_POR_PAGINA = 20;

async function salvarCacheSemBloquear(produtos: Produto[]) {
  if (Platform.OS === 'web') return;
  try {
    await salvarProdutosNoCache(produtos);
  } catch (erro) {
    console.warn('Não foi possível atualizar o cache local do catálogo:', erro);
  }
}

export function useProdutos(carregarAoMontar = true) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [temMais, setTemMais] = useState(true);
  const paginaRef = useRef(1);
  const buscaRef = useRef('');
  const requisicaoRef = useRef(0);
  const montadoRef = useRef(false);
  const carregandoMaisRef = useRef(false);
  const cacheInicialLidoRef = useRef(false);

  const atualizar = useCallback(async () => {
    const requisicao = ++requisicaoRef.current;
    buscaRef.current = '';
    paginaRef.current = 1;
    carregandoMaisRef.current = false;
    setCarregandoMais(false);
    setCarregando(true);
    setErro(null);
    setTemMais(true);

    if (!cacheInicialLidoRef.current && Platform.OS !== 'web') {
      cacheInicialLidoRef.current = true;
      try {
        const cache = await lerProdutosDoCache();
        if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
        if (cache.length > 0) {
          setProdutos(cache);
          setCarregando(false);
        }
      } catch (erroCache) {
        console.warn('Não foi possível ler o cache local do catálogo:', erroCache);
      }
    }

    try {
      const pagina = await listarProdutos(1, PRODUTOS_POR_PAGINA);
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      void salvarCacheSemBloquear(pagina.produtos);
      setProdutos(pagina.produtos);
      setTemMais(pagina.temMais);
    } catch (erroApi) {
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      setErro(mensagemDeErroApi(erroApi));
    } finally {
      if (montadoRef.current && requisicao === requisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, []);

  const buscar = useCallback(async (termo: string) => {
    const termoLimpo = termo.trim();
    if (!termoLimpo) {
      await atualizar();
      return;
    }

    const requisicao = ++requisicaoRef.current;
    buscaRef.current = termoLimpo;
    carregandoMaisRef.current = false;
    setCarregandoMais(false);
    setProdutos([]);
    setCarregando(true);
    setErro(null);
    setTemMais(false);

    try {
      const resultados = await buscarProdutos(termoLimpo);
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      void salvarCacheSemBloquear(resultados);
      setProdutos(resultados);
    } catch (erroApi) {
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      setErro(mensagemDeErroApi(erroApi));
    } finally {
      if (montadoRef.current && requisicao === requisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, [atualizar]);

  const carregarMais = useCallback(async () => {
    if (
      !montadoRef.current ||
      carregandoMaisRef.current ||
      carregando ||
      !temMais ||
      buscaRef.current
    ) return;

    const proximaPagina = paginaRef.current + 1;
    const requisicao = requisicaoRef.current;
    carregandoMaisRef.current = true;
    setCarregandoMais(true);

    try {
      const pagina = await listarProdutos(proximaPagina, PRODUTOS_POR_PAGINA);
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      void salvarCacheSemBloquear(pagina.produtos);
      paginaRef.current = proximaPagina;
      setProdutos((atuais) => {
        const ids = new Set(atuais.map((produto) => produto.id));
        return [...atuais, ...pagina.produtos.filter((produto) => !ids.has(produto.id))];
      });
      setTemMais(pagina.temMais);
    } catch (erroApi) {
      if (montadoRef.current && requisicao === requisicaoRef.current) {
        setErro(mensagemDeErroApi(erroApi));
      }
    } finally {
      if (montadoRef.current && requisicao === requisicaoRef.current) {
        carregandoMaisRef.current = false;
        setCarregandoMais(false);
      }
    }
  }, [carregando, temMais]);

  useEffect(() => {
    montadoRef.current = true;
    const temporizador = carregarAoMontar ? setTimeout(() => void atualizar(), 0) : undefined;
    return () => {
      if (temporizador) clearTimeout(temporizador);
      montadoRef.current = false;
      requisicaoRef.current += 1;
    };
  }, [atualizar, carregarAoMontar]);

  return { produtos, carregando, carregandoMais, erro, temMais, carregarMais, atualizar, buscar };
}
