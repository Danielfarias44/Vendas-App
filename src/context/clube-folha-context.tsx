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

import { useUsuario } from "@/context/usuario-context";
import {
    carregarMarcos,
    listarResgates,
    marcarResgateUsado,
    resgatarCupomAtomico,
} from "@/database/clube-folha-repository";
import { listarPedidos } from "@/database/pedidos-repository";
import {
    calcularDescontoCupom,
    calcularSaldo,
    criarResgate,
    cupomDisponivel,
    montarMissoes,
    montarProgresso,
    proximoCupom,
    validarCupom,
} from "@/services/clube-folha-service";
import type {
    Cupom,
    Missao,
    Progresso,
    Resgate,
    ResultadoCupom,
} from "@/types/clube-folha";
import type { Pedido } from "@/types/pedido";

type ClubeFolhaContextType = {
  carregando: boolean;
  erro: string | null;
  progresso: Progresso;
  missoes: Missao[];
  saldo: number;
  proximo: Cupom | null;
  resgates: Resgate[];
  /** Gasta folhas e devolve o cupom criado. Lança erro se o saldo não bastar. */
  resgatar: (cupom: Cupom) => Promise<Resgate>;
  recarregar: () => Promise<void>;

  /** Cupons resgatados que ainda podem ser usados (não consumidos e na validade). */
  cuponsDisponiveis: Resgate[];
  /** Cupom aplicado no carrinho (null se nenhum). Vale um por pedido. */
  cupomAplicado: Resgate | null;
  /** Valida o código digitado e, se for válido, aplica no carrinho. */
  aplicarCupom: (codigo: string, subtotal: number) => ResultadoCupom;
  removerCupom: () => void;
  /** Desconto em reais para este subtotal (0 se não houver cupom ou o mínimo não for atingido). */
  descontoDoCupom: (subtotal: number) => number;
  /** Marca o cupom aplicado como usado. Chamar quando o pedido for pago. */
  consumirCupom: () => Promise<void>;
};

const ClubeFolhaContext = createContext<ClubeFolhaContextType | null>(null);

async function carregarTudo() {
  const [pedidos, marcos, resgates] = await Promise.all([
    listarPedidos(),
    carregarMarcos(),
    listarResgates(),
  ]);
  return { pedidos, marcos, resgates };
}

const MARCOS_VAZIOS = {
  primeiroDesapego: false,
  avaliou: false,
};

export function ClubeFolhaProvider({ children }: { children: ReactNode }) {
  const { usuario } = useUsuario();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [marcos, setMarcos] = useState(MARCOS_VAZIOS);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [codigoAplicado, setCodigoAplicado] = useState<string | null>(null);

  // Recarga manual (ex.: ao abrir a tela do clube). Chamada por eventos, nunca direto num effect.
  const recarregar = useCallback(async () => {
    try {
      setErro(null);
      const d = await carregarTudo();
      setPedidos(d.pedidos);
      setMarcos(d.marcos);
      setResgates(d.resgates);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar o Clube Folha.");
    } finally {
      setCarregando(false);
    }
  }, []);

  // Carga inicial. setState só dentro dos callbacks assíncronos (regra set-state-in-effect).
  useEffect(() => {
    let ativo = true;
    carregarTudo()
      .then((d) => {
        if (!ativo) return;
        setPedidos(d.pedidos);
        setMarcos(d.marcos);
        setResgates(d.resgates);
      })
      .catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : "Não foi possível carregar o Clube Folha."); })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const progresso = useMemo(
    () => montarProgresso(usuario, pedidos, marcos),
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
      await resgatarCupomAtomico(resgate, cupom.folhas);
      setResgates((atual) => [resgate, ...atual]);
      return resgate;
    },
    [saldo],
  );

  const cuponsDisponiveis = useMemo(
    () => resgates.filter((r) => cupomDisponivel(r)),
    [resgates],
  );
  // Derivado do código: se o cupom for consumido ou expirar, deixa de contar sozinho.
  const cupomAplicado = useMemo(
    () => cuponsDisponiveis.find((r) => r.codigo === codigoAplicado) ?? null,
    [cuponsDisponiveis, codigoAplicado],
  );

  const aplicarCupom = useCallback(
    (codigo: string, subtotal: number): ResultadoCupom => {
      const resultado = validarCupom(codigo, resgates, subtotal);
      if (resultado.ok) setCodigoAplicado(resultado.resgate.codigo);
      return resultado;
    },
    [resgates],
  );

  const removerCupom = useCallback(() => setCodigoAplicado(null), []);

  const descontoDoCupom = useCallback(
    (subtotal: number) => calcularDescontoCupom(cupomAplicado, subtotal),
    [cupomAplicado],
  );

  const consumirCupom = useCallback(async () => {
    if (!cupomAplicado) return;
    await marcarResgateUsado(cupomAplicado.id);
    setResgates(await listarResgates());
    setCodigoAplicado(null);
  }, [cupomAplicado]);

  const valor: ClubeFolhaContextType = {
    carregando,
    erro,
    progresso,
    missoes,
    saldo,
    proximo,
    resgates,
    resgatar,
    recarregar,
    cuponsDisponiveis,
    cupomAplicado,
    aplicarCupom,
    removerCupom,
    descontoDoCupom,
    consumirCupom,
  };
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
