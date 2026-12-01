import { useCallback, useEffect, useState } from 'react';

import { listarProdutosPorCategoria, mensagemDeErroApi } from '@/api';
import type { Produto } from '@/types/produto';

export function useProdutosDaCategoria(categoria: string) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const carregar = useCallback((iniciar = false) => {
    let ativa = true;
    const busca = () => listarProdutosPorCategoria(categoria);
    if (iniciar) Promise.resolve().then(busca)
      .then((lista) => { if (ativa) { setProdutos(lista); setErro(null); } })
      .catch((e) => { if (ativa) setErro(mensagemDeErroApi(e)); })
      .finally(() => { if (ativa) setCarregando(false); });
    else busca()
      .then((lista) => { if (ativa) { setProdutos(lista); setErro(null); } })
      .catch((e) => { if (ativa) setErro(mensagemDeErroApi(e)); })
      .finally(() => { if (ativa) setCarregando(false); });
    return () => { ativa = false; };
  }, [categoria]);

  useEffect(() => carregar(true), [carregar, tentativa]);

  function tentarNovamente() { setCarregando(true); setProdutos([]); setErro(null); setTentativa((n) => n + 1); }

  return { produtos, carregando, erro, tentarNovamente };
}
