// Estado do Clube Folha: carrega dados, calcula saldo/missões e resgata cupons.
// Precisa ficar DENTRO do UsuarioProvider (usa useUsuario). Ver src/app/_layout.tsx.
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { PROGRESSO_MOCK, USAR_MOCK } from "@/constants/mock-clube-folha";
import { useUsuario } from "@/context/usuario-context";
import {
    carregarMarcos,
    listarResgates,
    salvarResgate,
} from "@/database/clube-folha-repository";
import { listarPedidos } from "@/database/pedidos-repository";
import {
    calcularSaldo,
    criarResgate,
    montarMissoes,
    montarProgresso,
    proximoCupom,
} from "@/services/clube-folha-service";
import type { Cupom, Missao, Progresso, Resgate } from "@/types/clube-folha";
import type { Pedido } from "@/types/pedido";

type ClubeFolhaContextType = {
  carregando: boolean;
  progresso: Progresso;
  missoes: Missao[];
  saldo: number;
  proximo: Cupom | null;
  resgates: Resgate[];
  /** Gasta folhas e devolve o cupom criado. Lança erro se o saldo não bastar. */
  resgatar: (cupom: Cupom) => Promise<Resgate>;
  recarregar: () => Promise<void>;
};

const ClubeFolhaContext = createContext<ClubeFolhaContextType | null>(null);

const MARCOS_VAZIOS = {
  primeiroDesapego: false,
  avaliou: false,
  convidou: false,
  enviouReparo: false,
};

type Marcos = typeof MARCOS_VAZIOS;

type DadosClube = {
  pedidos: Pedido[];
  marcos: Marcos;
  resgates: Resgate[];
};

/** Só lê os dados (não mexe em estado). */
async function lerDados(): Promise<DadosClube> {
  const [pedidos, marcos, resgates] = await Promise.all([
    listarPedidos(),
    carregarMarcos(),
    listarResgates(),
  ]);
  return { pedidos, marcos, resgates };
}

export function ClubeFolhaProvider({ children }: { children: ReactNode }) {
  const { usuario } = useUsuario();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [marcos, setMarcos] = useState<Marcos>(MARCOS_VAZIOS);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Carga inicial. O setState fica só dentro dos callbacks assíncronos
  // (.then/.catch/.finally), que é o que a regra react-hooks/set-state-in-effect permite.
  useEffect(() => {
    let cancelado = false;
    lerDados()
      .then((d) => {
        if (cancelado) return;
        setPedidos(d.pedidos);
        setMarcos(d.marcos);
        setResgates(d.resgates);
      })
      .catch((e) => {
        console.log("Clube Folha: erro ao carregar", e);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  // Recarga manual (chamada por eventos, não por efeito).
  const recarregar = useCallback(async () => {
    try {
      const d = await lerDados();
      setPedidos(d.pedidos);
      setMarcos(d.marcos);
      setResgates(d.resgates);
    } catch (e) {
      console.log("Clube Folha: erro ao carregar", e);
    } finally {
      setCarregando(false);
    }
  }, []);

  const progresso = useMemo(
    () =>
      USAR_MOCK ? PROGRESSO_MOCK : montarProgresso(usuario, pedidos, marcos),
    [usuario, pedidos, marcos],
  );
  const missoes = useMemo(() => montarMissoes(progresso), [progresso]);
  const saldo = useMemo(
    () => calcularSaldo(progresso, resgates),
    [progresso, resgates],
  );
  const proximo = useMemo(() => proximoCupom(saldo), [saldo]);

  const resgatar = useCallback(
    async (cupom: Cupom) => {
      if (saldo < cupom.folhas)
        throw new Error("Saldo de folhas insuficiente.");
      const resgate = criarResgate(cupom);
      await salvarResgate(resgate);
      setResgates((atual) => [resgate, ...atual]);
      return resgate;
    },
    [saldo],
  );

  const valor = useMemo<ClubeFolhaContextType>(
    () => ({
      carregando,
      progresso,
      missoes,
      saldo,
      proximo,
      resgates,
      resgatar,
      recarregar,
    }),
    [
      carregando,
      progresso,
      missoes,
      saldo,
      proximo,
      resgates,
      resgatar,
      recarregar,
    ],
  );

  return (
    <ClubeFolhaContext.Provider value={valor}>
      {children}
    </ClubeFolhaContext.Provider>
  );
}

export function useClubeFolha() {
  const ctx = useContext(ClubeFolhaContext);
  if (!ctx)
    throw new Error(
      "useClubeFolha deve ser usado dentro de ClubeFolhaProvider",
    );
  return ctx;
}
