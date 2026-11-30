import { listarProdutos, mensagemDeErroApi } from '@/api';
import type { Produto } from '@/types/produto';
import { useEffect, useState } from 'react';

export function useProdutos(){
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
  listarProdutos(1)
    .then((resultado) => setProdutos(resultado.produtos))
    .catch((e) => setErro(mensagemDeErroApi(e)))
    .finally(() => setCarregando(false));
}, [tentativa]);

  function atualizar() {
  setCarregando(true);
  setErro(null);
  setTentativa((n) => n + 1);
}

  return { produtos, carregando, erro, atualizar };
}
