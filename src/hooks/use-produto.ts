import { useCallback, useEffect, useRef, useState } from 'react';

import { buscarProduto } from '@/api/produtos';
import { mensagemDeErroApi } from '@/api/erros';
import type { Produto } from '@/types/produto';

export function useProduto(id: number) {
  const [produto, setProduto] = useState<Produto | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const requisicaoRef = useRef(0);
  const montadoRef = useRef(false);

  const carregar = useCallback(async () => {
    const requisicao = ++requisicaoRef.current;
    setCarregando(true);
    setErro(null);

    try {
      const resultado = await buscarProduto(id);
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      setProduto(resultado);
    } catch (erroApi) {
      if (!montadoRef.current || requisicao !== requisicaoRef.current) return;
      setProduto(null);
      setErro(mensagemDeErroApi(erroApi));
    } finally {
      if (montadoRef.current && requisicao === requisicaoRef.current) {
        setCarregando(false);
      }
    }
  }, [id]);

  useEffect(() => {
    montadoRef.current = true;
    const temporizador = setTimeout(() => void carregar(), 0);
    return () => {
      clearTimeout(temporizador);
      montadoRef.current = false;
      requisicaoRef.current += 1;
    };
  }, [carregar]);

  return { produto, carregando, erro, tentarNovamente: carregar };
}
