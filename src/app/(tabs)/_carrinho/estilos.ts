import { StyleSheet } from "react-native";

import { Cores, Fontes } from "@/constants/tema";

import { Extra } from "./formatacao";

export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  conteudo: { paddingHorizontal: 24, paddingVertical: 40 },
  conteudoCentral: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  centro: {
    flex: 1,
    backgroundColor: Cores.offWhite,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  limite: { width: "100%", maxWidth: 1080, alignSelf: "center" },
  limiteTexto: { width: "100%", maxWidth: 760, alignSelf: "center" },

  etiqueta: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
    letterSpacing: 1.2,
  },
  titulo: {
    marginTop: 18,
    color: Cores.floresta,
    fontFamily: Fontes.titulo,
    fontSize: 44,
    lineHeight: 52,
  },
  descricao: {
    maxWidth: 640,
    marginTop: 16,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 17,
    lineHeight: 27,
  },
  acoes: { alignItems: "flex-start", gap: 12, marginTop: 30 },

  primario: {
    minHeight: 50,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: Cores.floresta,
  },
  primarioCheio: { alignItems: "center" },
  textoPrimario: {
    color: Cores.offWhite,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
  },
  pressionado: { opacity: 0.72 },
  desabilitado: { opacity: 0.4 },

  colunas: { gap: 28, marginTop: 28 },
  colunasLarga: { flexDirection: "row", alignItems: "flex-start" },
  colunaEsq: { flex: 1 },

  rotulo: {
    color: Extra.mudo,
    fontFamily: Fontes.textoSemibold,
    fontSize: 12,
    letterSpacing: 0.6,
    marginBottom: 12,
  },

  busca: {
    borderWidth: 1,
    borderColor: Extra.linha,
    backgroundColor: Extra.branco,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
  },
  semResultado: {
    color: Extra.mudo,
    fontFamily: Fontes.texto,
    fontSize: 14,
    marginBottom: 20,
  },

  item: { flexDirection: "row", gap: 16, marginBottom: 20 },
  foto: { width: 110, height: 140, backgroundColor: Extra.painel },
  itemInfo: { flex: 1, gap: 4 },
  categoria: {
    color: Extra.mudo,
    fontFamily: Fontes.texto,
    fontSize: 12,
    textTransform: "capitalize",
  },
  nomeItem: {
    color: Cores.floresta,
    fontFamily: Fontes.titulo,
    fontSize: 20,
    lineHeight: 26,
  },
  detalhes: {
    color: Extra.mudo,
    fontFamily: Fontes.texto,
    fontSize: 13,
    lineHeight: 19,
  },
  precoItem: {
    color: Cores.carvao,
    fontFamily: Fontes.textoSemibold,
    fontSize: 17,
    marginTop: 4,
  },

  quantidade: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Extra.linha,
    marginTop: 8,
  },
  qtdBotao: {
    color: Cores.floresta,
    fontFamily: Fontes.texto,
    fontSize: 18,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  qtdNumero: {
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 14,
    minWidth: 24,
    textAlign: "center",
  },
  acoesItem: { flexDirection: "row", gap: 20, marginTop: 8 },
  acao: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
    textDecorationLine: "underline",
  },

  entrega: {
    borderWidth: 1,
    borderColor: Extra.linha,
    padding: 16,
    gap: 8,
    marginTop: 4,
  },
  entregaTitulo: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
  },
  cepLinha: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Extra.branco,
    paddingHorizontal: 14,
    minHeight: 44,
  },
  cepInput: {
    flex: 1,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 14,
  },

  resumo: { backgroundColor: Extra.painel, padding: 20, gap: 14 },
  resumoLargo: { width: 340 },
  resumoTitulo: {
    color: Cores.floresta,
    fontFamily: Fontes.titulo,
    fontSize: 24,
    marginBottom: 4,
  },

  linhaValor: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  linhaRotulo: { color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 14 },
  linhaNumero: { color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 15 },
  linhaForte: { fontFamily: Fontes.textoSemibold, fontSize: 16 },
  divisor: { height: 1, backgroundColor: Extra.linha },

  cupom: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Extra.branco,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  cupomInput: {
    flex: 1,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 14,
  },
  cupomAplicar: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 14,
  },
  cupomAtivo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: Extra.branco,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  cupomAtivoTexto: {
    flex: 1,
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
  },
  cuponsLista: { gap: 8 },
  cupomOpcao: {
    borderWidth: 1,
    borderColor: Extra.linha,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 2,
  },
  cupomOpcaoTitulo: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
  },
  erro: { color: Extra.erro, fontFamily: Fontes.texto, fontSize: 12 },
  link: {
    color: Cores.floresta,
    fontFamily: Fontes.texto,
    fontSize: 13,
    textDecorationLine: "underline",
  },
  nota: {
    color: Extra.mudo,
    fontFamily: Fontes.texto,
    fontSize: 12,
    lineHeight: 18,
  },
});
