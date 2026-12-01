import { useEffect, useState } from 'react';

import { listarProdutosPorCategoria, mensagemDeErroApi } from '@/api';
import type { Produto } from '@/types/produto';

export function useProdutosDaCategoria(categoria: string) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    listarProdutosPorCategoria(categoria)
      .then((lista) => setProdutos(lista))
      .catch((e) => setErro(mensagemDeErroApi(e)))
      .finally(() => setCarregando(false));
  }, [categoria, tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErro(null);
    setTentativa((n) => n + 1);
  }

  return { produtos, carregando, erro, tentarNovamente };
}