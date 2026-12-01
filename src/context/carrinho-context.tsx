// Estado global do carrinho. VERSÃO DE TESTE: tudo em memória, iniciando com dados mock.
// TODO: trocar por carrinho-repository (carregar do banco ao iniciar e persistir cada ação).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { ITENS_CARRINHO_MOCK } from "@/constants/mock-carrinho";
import type { ItemCarrinho } from "@/types/carrinho";
import type { Produto } from "@/types/produto";

// Flags de teste
const USAR_MOCK = true; // false → carrinho vazio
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

/** Só lê os itens salvos (não mexe em estado). */
async function lerItensSalvos(tentativa: number): Promise<ItemCarrinho[]> {
  // TODO: return listarItens();  (carrinho-repository)
  await new Promise((r) => setTimeout(r, ATRASO_MS));
  if (SIMULAR_ERRO && tentativa === 0) throw new Error("falha simulada");
  return USAR_MOCK ? ITENS_CARRINHO_MOCK : [];
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // O setState fica só dentro dos callbacks assíncronos (.then/.catch/.finally),
  // que é o que a regra react-hooks/set-state-in-effect permite.
  // Para recarregar, mudamos "tentativa" e o efeito roda de novo.
  useEffect(() => {
    let cancelado = false;
    lerItensSalvos(tentativa)
      .then((lista) => {
        if (!cancelado) setItens(lista);
      })
      .catch(() => {
        if (!cancelado) setErro("Não foi possível carregar seu carrinho.");
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const recarregar = useCallback(() => {
    setErro(null);
    setCarregando(true);
    setTentativa((t) => t + 1);
  }, []);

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
