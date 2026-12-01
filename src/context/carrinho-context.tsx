// Estado global do carrinho, sincronizado com o banco (carrinho-repository).
// Regra: atualiza o estado na hora (a tela reage rápido) e persiste no banco em seguida.
// Se salvar falhar, o estado é restaurado a partir do banco para não ficar dessincronizado.
// Requer: iniciarBanco() concluído ANTES deste Provider ser montado (ver src/app/_layout.tsx).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  adicionarItem,
  alterarQuantidade as alterarQuantidadeNoBanco,
  limparCarrinho,
  listarItens,
  removerItem,
} from "@/database/carrinho-repository";
import type { ItemCarrinho } from "@/types/carrinho";
import type { Produto } from "@/types/produto";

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
  limpar: () => Promise<void>;
  sincronizarVazio: () => void;
};

const CarrinhoContext = createContext<CarrinhoContextType | null>(null);

const MENSAGEM_PADRAO = "Não foi possível carregar seu carrinho.";

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // Carrega os itens do banco ao iniciar (e a cada "Tentar novamente").
  // O setState fica só dentro dos callbacks assíncronos, que é o que a regra
  // react-hooks/set-state-in-effect permite.
  useEffect(() => {
    let cancelado = false;
    listarItens()
      .then((lista) => {
        if (!cancelado) setItens(lista);
      })
      .catch((e: unknown) => {
        if (!cancelado)
          setErro(e instanceof Error ? e.message : MENSAGEM_PADRAO);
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

  // Roda a gravação no banco; se falhar, volta ao que está salvo.
  const persistir = useCallback((acao: () => Promise<void>) => {
    acao().catch((e: unknown) => {
      console.error("Carrinho: falha ao salvar, restaurando do banco.", e);
      listarItens()
        .then(setItens)
        .catch(() =>
          setErro("Não foi possível salvar as alterações do carrinho."),
        );
    });
  }, []);

  const adicionar = useCallback(
    (produto: Produto) => {
      if (itens.some((i) => i.produto.id === produto.id)) return;
      setItens((atual) => {
        if (atual.some((i) => i.produto.id === produto.id)) return atual;
        return [...atual, { produto, quantidade: 1 }];
      });
      persistir(() => adicionarItem(produto, 1));
    },
    [itens, persistir],
  );

  const remover = useCallback(
    (produtoId: number) => {
      setItens((atual) => atual.filter((i) => i.produto.id !== produtoId));
      persistir(() => removerItem(produtoId));
    },
    [persistir],
  );

  const alterarQuantidade = useCallback(
    (produtoId: number, quantidade: number) => {
      if (quantidade <= 0) {
        setItens((atual) => atual.filter((i) => i.produto.id !== produtoId));
        persistir(() => removerItem(produtoId));
        return;
      }
      // Cada anúncio representa uma peça única, então a quantidade máxima é 1.
      setItens((atual) => atual.map((i) => i.produto.id === produtoId ? { ...i, quantidade: 1 } : i));
      persistir(() => alterarQuantidadeNoBanco(produtoId, 1));
    },
    [persistir],
  );

  const limpar = useCallback(async () => {
    setItens([]);
    try { await limparCarrinho(); } catch (erro) { setItens(await listarItens()); throw erro; }
  }, []);

  const sincronizarVazio = useCallback(() => setItens([]), []);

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
      sincronizarVazio,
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
      sincronizarVazio,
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
