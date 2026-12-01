// Estado global do carrinho. VERSÃO DE TESTE: tudo em memória, iniciando com dados mock.
// TODO: trocar por carrinho-repository (carregar do banco ao iniciar e persistir cada ação).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ITENS_CARRINHO_MOCK } from "@/constants/mock-carrinho";
import type { ItemCarrinho } from "@/types/carrinho";
import type { Produto } from "@/types/produto";

// Flags de teste
const USAR_MOCK = false; // false → carrinho vazio
const ATRASO_MS = 700; // simula o tempo de leitura do banco (0 para desligar)
const SIMULAR_ERRO = false; // true → 1ª carga falha; "Tentar novamente" funciona
type CarrinhoContextType = {
  itens: ItemCarrinho[];
  total: number;
  quantidadeTotal: number;
  carregando: boolean;
  erro: string | null;
  recarregar: () => void;
  adicionar: (produto: Produto) => void;
  remover: (produtoId: number) => void;
  alterarQuantidade: (produtoId: number, quantidade: number) => void;
  limpar: () => void;
};

const CarrinhoContext = createContext<CarrinhoContextType | null>(null);

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const tentativas = useRef(0);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      await new Promise((r) => setTimeout(r, ATRASO_MS));

      tentativas.current += 1;

      if (SIMULAR_ERRO && tentativas.current === 1) {
        throw new Error("falha simulada");
      }

      setItens(USAR_MOCK ? ITENS_CARRINHO_MOCK : []);
    } catch {
      setErro("Não foi possível carregar seu carrinho.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void carregar();
    }, 0);

    return () => clearTimeout(timer);
  }, [carregar]);

  const recarregar = useCallback(() => {
    setErro(null);
    setCarregando(true);
    void carregar();
  }, [carregar]);

  const adicionar = useCallback((produto: Produto) => {
    setItens((atual) => {
      const existe = atual.some((i) => i.produto.id === produto.id);
      return existe
        ? atual.map((i) =>
            i.produto.id === produto.id
              ? { ...i, quantidade: i.quantidade + 1 }
              : i,
          )
        : [...atual, { produto, quantidade: 1 }];
    });
  }, []);

  const remover = useCallback((produtoId: number) => {
    setItens((atual) => atual.filter((i) => i.produto.id !== produtoId));
  }, []);

  const alterarQuantidade = useCallback(
    (produtoId: number, quantidade: number) => {
      setItens((atual) =>
        quantidade <= 0
          ? atual.filter((i) => i.produto.id !== produtoId)
          : atual.map((i) =>
              i.produto.id === produtoId ? { ...i, quantidade } : i,
            ),
      );
    },
    [],
  );

  const limpar = useCallback(() => setItens([]), []);

  const total = useMemo(
    () => itens.reduce((soma, i) => soma + i.produto.preco * i.quantidade, 0),
    [itens],
  );
  const quantidadeTotal = useMemo(
    () => itens.reduce((soma, i) => soma + i.quantidade, 0),
    [itens],
  );

  const valor = useMemo<CarrinhoContextType>(
    () => ({
      itens,
      total,
      quantidadeTotal,
      carregando,
      erro,
      recarregar,
      adicionar,
      remover,
      alterarQuantidade,
      limpar,
    }),
    [
      itens,
      total,
      quantidadeTotal,
      carregando,
      erro,
      recarregar,
      adicionar,
      remover,
      alterarQuantidade,
      limpar,
    ],
  );

  return (
    <CarrinhoContext.Provider value={valor}>
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const ctx = useContext(CarrinhoContext);
  if (!ctx)
    throw new Error("useCarrinho deve ser usado dentro de CarrinhoProvider");
  return ctx;
}
