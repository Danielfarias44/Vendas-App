// Regras do Clube Folha em funções puras (sem React, sem banco): fáceis de testar.
import {
  CUPONS,
  FOLHAS_AVALIACAO,
  FOLHAS_CONVITE,
  FOLHAS_PERFIL,
  FOLHAS_POR_COMPRA,
  FOLHAS_PRIMEIRO_DESAPEGO,
  FOLHAS_REPARO,
  MAX_COMPRAS_PREMIADAS,
  VALIDADE_CUPOM_DIAS,
} from "@/constants/clube-folha";
import type {
  Cupom,
  Marcos,
  Missao,
  Progresso,
  Resgate,
  ResultadoCupom,
} from "@/types/clube-folha";
import type { Pedido } from "@/types/pedido";
import type { Usuario } from "@/types/usuario";

/** Junta usuário, pedidos e marcos no progresso do clube. */
export function montarProgresso(
  usuario: Usuario | null,
  pedidos: Pedido[],
  marcos: Marcos,
): Progresso {
  return {
    ...marcos,
    // Perfil completo = nome, e-mail e endereço preenchidos.
    perfilCompleto: !!(usuario?.nome && usuario?.email && usuario?.endereco),
    // TODO: StatusPedido não tem "entregue"; usando 'pago' por enquanto.
    comprasConcluidas: pedidos.filter((p) => p.status === "pago").length,
  };
}

export function comprasPremiadas(p: Progresso): number {
  return Math.min(p.comprasConcluidas, MAX_COMPRAS_PREMIADAS);
}

export function calcularFolhasGanhas(p: Progresso): number {
  return (
    (p.perfilCompleto ? FOLHAS_PERFIL : 0) +
    (p.primeiroDesapego ? FOLHAS_PRIMEIRO_DESAPEGO : 0) +
    comprasPremiadas(p) * FOLHAS_POR_COMPRA +
    (p.avaliou ? FOLHAS_AVALIACAO : 0) +
    (p.convidou ? FOLHAS_CONVITE : 0) +
    (p.enviouReparo ? FOLHAS_REPARO : 0)
  );
}

export function calcularSaldo(p: Progresso, resgates: Resgate[]): number {
  const gastas = resgates.reduce((total, r) => total + r.folhas, 0);
  return Math.max(0, calcularFolhasGanhas(p) - gastas);
}

/** Primeiro cupom ainda não alcançado, ou null se já alcançou todos. */
export function proximoCupom(saldo: number): Cupom | null {
  return CUPONS.find((c) => saldo < c.folhas) ?? null;
}

export function montarMissoes(p: Progresso): Missao[] {
  const compras = comprasPremiadas(p);
  return [
    {
      id: "perfil",
      titulo: "Complete seu perfil",
      descricao: "Conte um pouco sobre você.",
      folhas: FOLHAS_PERFIL,
      concluida: p.perfilCompleto,
      acao: {
        tipo: "rota",
        rotulo: "Completar perfil",
        destino: "/(tabs)/perfil",
      },
    },
    {
      id: "desapego",
      titulo: "Seu primeiro desapego",
      descricao: "Publique sua primeira peça aprovada.",
      folhas: FOLHAS_PRIMEIRO_DESAPEGO,
      concluida: p.primeiroDesapego,
      acao: { tipo: "rota", rotulo: "Publicar peça", destino: "/vender" },
    },
    {
      id: "circular",
      titulo: "Faça circular",
      descricao: `${FOLHAS_POR_COMPRA} folhas por compra entregue.`,
      folhas: FOLHAS_POR_COMPRA * MAX_COMPRAS_PREMIADAS,
      concluida: compras >= MAX_COMPRAS_PREMIADAS,
      status:
        compras > 0
          ? `${compras} ${compras === 1 ? "compra concluída" : "compras concluídas"}`
          : undefined,
      acao: { tipo: "rota", rotulo: "Ver peças", destino: "/" },
    },
    {
      id: "avaliacao",
      titulo: "Compartilhe sua experiência",
      descricao: "Avalie uma compra recebida. Uma vez.",
      folhas: FOLHAS_AVALIACAO,
      concluida: p.avaliou,
      acao: {
        tipo: "rota",
        rotulo: "Ver meus pedidos",
        destino: "/meus-pedidos",
      },
    },
    {
      id: "convite",
      titulo: "Convide para o movimento",
      descricao: "Ganhe folhas na 1ª compra entregue do convite.",
      folhas: FOLHAS_CONVITE,
      concluida: p.convidou,
      acao: { tipo: "convidar", rotulo: "Convidar alguém ↗" },
    },
    {
      id: "reparo",
      titulo: "Cuide antes de substituir",
      descricao: "Envie o antes e depois de um reparo.",
      folhas: FOLHAS_REPARO,
      concluida: p.enviouReparo,
      // TODO: tela/fluxo de envio de reparo.
      acao: {
        tipo: "em-breve",
        rotulo: "Enviar meu reparo ↗",
        mensagem: "O envio de reparos ainda não está disponível.",
      },
    },
  ];
}

/** Cria o cupom resgatado. TODO: o código real deve vir do backend. */
export function criarResgate(cupom: Cupom, agora = new Date()): Resgate {
  const expira = new Date(agora);
  expira.setDate(expira.getDate() + VALIDADE_CUPOM_DIAS);
  const sufixo = Math.random().toString(36).slice(2, 8).toUpperCase();
  return {
    id: `${agora.getTime()}-${cupom.folhas}`,
    codigo: `FOLHA${cupom.desconto}-${sufixo}`,
    desconto: cupom.desconto,
    minimo: cupom.minimo,
    folhas: cupom.folhas,
    criadoEm: agora.toISOString(),
    expiraEm: expira.toISOString(),
    usadoEm: null,
  };
}

/** Cupom que ainda pode ser usado: não consumido e dentro da validade. */
export function cupomDisponivel(r: Resgate, agora = new Date()): boolean {
  return !r.usadoEm && new Date(r.expiraEm) > agora;
}

/** Valida o código digitado no carrinho contra os cupons resgatados no Clube Folha. */
export function validarCupom(
  codigo: string,
  resgates: Resgate[],
  subtotal: number,
  agora = new Date(),
): ResultadoCupom {
  const cod = codigo.trim().toUpperCase();
  const r = resgates.find((x) => x.codigo === cod);
  if (!r) return { ok: false, motivo: "Cupom inválido ou expirado." };
  if (r.usadoEm) return { ok: false, motivo: "Este cupom já foi utilizado." };
  if (new Date(r.expiraEm) <= agora)
    return { ok: false, motivo: "Este cupom expirou." };
  if (subtotal < r.minimo) {
    return {
      ok: false,
      motivo: `Cupom válido em compras a partir de R$ ${r.minimo}.`,
    };
  }
  return { ok: true, resgate: r };
}

/** Desconto em reais: abate só do valor das peças e nunca passa do subtotal. */
export function calcularDescontoCupom(
  resgate: Resgate | null,
  subtotal: number,
): number {
  if (!resgate || subtotal < resgate.minimo) return 0;
  return Math.min(resgate.desconto, subtotal);
}
