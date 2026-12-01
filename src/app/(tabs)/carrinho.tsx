// Carrinho: lista de itens (useCarrinho), total e botão "Continuar para pagamento" → /checkout.
// Segue o padrão da TelaPlanejada: tokens de @/constants/tema, etiqueta + título (header), conteúdo limitado e centralizado.
// Usa: EstadoCarregando, EstadoErro e BarraBusca (filtra itens do carrinho).
import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import { BarraBusca } from "@/components/barra-busca";
import { EstadoCarregando } from "@/components/estado-carregando";
import { EstadoErro } from "@/components/estado-erro";
import { Cores, Fontes } from "@/constants/tema";
import { useCarrinho } from "@/context/carrinho-context";

// TODO(tema): estes tokens eu ainda não vi em Cores (tema.ts). Trocar pelos nomes reais, ou adicionar lá.
const Extra = {
  painel: "#E8E3D6", // bege do resumo do pedido
  linha: "#DDD8CB", // bordas
  mudo: "#6B7068", // texto secundário
  branco: "#FBFAF6", // fundo de campos
  erro: "#9A3B2E",
};

// TODO(frete): trocar por cálculo real a partir do CEP do usuário.
const FRETE_PADRAO = 18.9;
const PRAZO_FRETE = "Em até 7 dias úteis";
// TODO(endereço): vir do usuário logado (usuario-context).
const ENTREGA_MOCK = { cidade: "São Paulo", cep: "01310-100" };
// TODO(cupom): validar no backend / tabela de cupons.
const CUPONS_MOCK: Record<string, number> = { FOLHA10: 0.1 };
// TODO(clube folha): regra real de pontos.
const FOLHAS_POR_COMPRA = 50;

const brl = (valor: number) =>
  `R$ ${valor
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

/* ------------------------------------------------------------------ */
/* Tela                                                                */
/* ------------------------------------------------------------------ */
export default function TelaCarrinho() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const larga = width >= 768;
  const pequena = width < 380;

  const {
    itens,
    total: subtotal,
    quantidadeTotal,
    carregando,
    erro: erroCarrinho,
    recarregar,
    remover,
    alterarQuantidade,
  } = useCarrinho();

  const [busca, setBusca] = useState("");
  const [codigoCupom, setCodigoCupom] = useState("");
  const [cupom, setCupom] = useState<{
    codigo: string;
    percentual: number;
  } | null>(null);
  const [erroCupom, setErroCupom] = useState<string | null>(null);

  // Filtro da barra de busca (só afeta a lista; o resumo considera o carrinho inteiro).
  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo
      ? itens.filter((i) => i.produto.titulo.toLowerCase().includes(termo))
      : itens;
  }, [itens, busca]);

  const frete = itens.length > 0 ? FRETE_PADRAO : 0;
  const desconto = cupom ? subtotal * cupom.percentual : 0;
  const totalFinal = subtotal + frete - desconto;

  function aplicarCupom() {
    const codigo = codigoCupom.trim().toUpperCase();
    const percentual = CUPONS_MOCK[codigo];
    if (!percentual) {
      setCupom(null);
      setErroCupom("Cupom inválido ou expirado.");
      return;
    }
    setErroCupom(null);
    setCupom({ codigo, percentual });
  }

  function moverParaFavoritos() {
    // TODO: favoritos-repository.adicionarFavorito(produto.id) + remover(produto.id) do carrinho.
    Alert.alert("Em breve", "Favoritos ainda não está disponível.");
  }

  function alterarCep() {
    // TODO: modal de CEP + serviço de frete.
    Alert.alert("Em breve", "A alteração de CEP ainda não está disponível.");
  }

  function abrirClubeFolha() {
    // TODO: rota/tela do Clube Folha.
    Alert.alert("Em breve", "O Clube Folha ainda não está disponível.");
  }

  /* --------------------------- Carregando --------------------------- */
  if (carregando) {
    return (
      <View style={estilos.centro}>
        <EstadoCarregando />
      </View>
    );
  }

  /* ----------------------------- Erro ------------------------------- */
  if (erroCarrinho) {
    return (
      <View style={estilos.centro}>
        <EstadoErro mensagem={erroCarrinho} onTentarNovamente={recarregar} />
      </View>
    );
  }

  /* ----------------------------- Vazio ------------------------------ */
  if (itens.length === 0) {
    return (
      <ScrollView
        style={estilos.tela}
        contentContainerStyle={estilos.conteudoCentral}
      >
        <View style={estilos.limiteTexto}>
          <Text style={estilos.etiqueta}>REVESTE / SUA SACOLA</Text>
          <Text
            accessibilityRole="header"
            style={[
              estilos.titulo,
              { fontSize: pequena ? 34 : 44, lineHeight: pequena ? 42 : 52 },
            ]}
          >
            Seu carrinho está vazio
          </Text>
          <Text style={estilos.descricao}>
            Peças com história esperam por você. Explore as novidades e salve as
            que gostar.
          </Text>
          <View style={estilos.acoes}>
            <Link href="/(tabs)" asChild>
              <Pressable
                accessibilityRole="link"
                style={({ pressed }) => [
                  estilos.primario,
                  pressed && estilos.pressionado,
                ]}
              >
                <Text style={estilos.textoPrimario}>Ver novidades</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    );
  }

  /* ----------------------------- Cheio ------------------------------ */
  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <View style={estilos.limite}>
        <Text style={estilos.etiqueta}>REVESTE / SUA SACOLA</Text>
        <Text
          accessibilityRole="header"
          style={[
            estilos.titulo,
            { fontSize: pequena ? 32 : 40, lineHeight: pequena ? 40 : 48 },
          ]}
        >
          Sua próxima história começa aqui.
        </Text>

        <View style={[estilos.colunas, larga && estilos.colunasLarga]}>
          {/* Coluna esquerda: busca + itens + entrega */}
          <View style={larga ? estilos.colunaEsq : undefined}>
            <Text style={estilos.rotulo}>
              Sua sacola ({quantidadeTotal}{" "}
              {quantidadeTotal === 1 ? "peça" : "peças"})
            </Text>

            <View style={estilos.busca}>
              <BarraBusca onBuscar={setBusca} />
            </View>

            {visiveis.length === 0 ? (
              <Text style={estilos.semResultado}>
                Nenhuma peça da sacola corresponde a “{busca.trim()}”.
              </Text>
            ) : (
              visiveis.map(({ produto, quantidade }) => (
                <View key={produto.id} style={estilos.item}>
                  <Image
                    source={{ uri: produto.thumbnail }}
                    style={estilos.foto}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={estilos.itemInfo}>
                    <Text style={estilos.categoria}>{produto.categoria}</Text>
                    <Text style={estilos.nomeItem} numberOfLines={2}>
                      {produto.titulo}
                    </Text>
                    <Text style={estilos.precoItem}>{brl(produto.preco)}</Text>

                    <View style={estilos.quantidade}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Diminuir quantidade"
                        hitSlop={8}
                        onPress={() =>
                          quantidade > 1
                            ? alterarQuantidade(produto.id, quantidade - 1)
                            : remover(produto.id)
                        }
                        style={({ pressed }) => pressed && estilos.pressionado}
                      >
                        <Text style={estilos.qtdBotao}>−</Text>
                      </Pressable>
                      <Text style={estilos.qtdNumero}>{quantidade}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Aumentar quantidade"
                        hitSlop={8}
                        onPress={() =>
                          alterarQuantidade(produto.id, quantidade + 1)
                        }
                        style={({ pressed }) => pressed && estilos.pressionado}
                      >
                        <Text style={estilos.qtdBotao}>+</Text>
                      </Pressable>
                    </View>

                    <View style={estilos.acoesItem}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={moverParaFavoritos}
                        hitSlop={8}
                      >
                        <Text style={estilos.acao}>Mover para favoritos</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => remover(produto.id)}
                        hitSlop={8}
                      >
                        <Text style={estilos.acao}>Remover</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))
            )}

            <View style={estilos.entrega}>
              <Text style={estilos.entregaTitulo}>
                Entrega em {ENTREGA_MOCK.cidade} — {ENTREGA_MOCK.cep}
              </Text>
              <Text style={estilos.detalhes}>
                Frete padrão: {brl(FRETE_PADRAO)} • {PRAZO_FRETE}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={alterarCep}
                hitSlop={8}
              >
                <Text style={estilos.acao}>Alterar CEP</Text>
              </Pressable>
            </View>
          </View>

          {/* Coluna direita: resumo */}
          <View style={[estilos.resumo, larga && estilos.resumoLargo]}>
            <Text accessibilityRole="header" style={estilos.resumoTitulo}>
              Resumo do pedido
            </Text>

            <LinhaValor rotulo="Subtotal" valor={brl(subtotal)} />
            <LinhaValor rotulo="Frete" valor={brl(frete)} />
            <LinhaValor
              rotulo={cupom ? `Descontos (${cupom.codigo})` : "Descontos"}
              valor={desconto > 0 ? `− ${brl(desconto)}` : "—"}
            />
            <View style={estilos.divisor} />
            <LinhaValor rotulo="Total" valor={brl(totalFinal)} forte />

            <View style={estilos.cupom}>
              <TextInput
                value={codigoCupom}
                onChangeText={setCodigoCupom}
                placeholder="Seu cupom"
                placeholderTextColor={Extra.mudo}
                autoCapitalize="characters"
                autoCorrect={false}
                style={estilos.cupomInput}
                onSubmitEditing={aplicarCupom}
              />
              <Pressable
                accessibilityRole="button"
                onPress={aplicarCupom}
                hitSlop={8}
              >
                <Text style={estilos.cupomAplicar}>Aplicar</Text>
              </Pressable>
            </View>
            {erroCupom ? <Text style={estilos.erro}>{erroCupom}</Text> : null}

            <Pressable accessibilityRole="link" onPress={abrirClubeFolha}>
              <Text style={estilos.link}>
                Tem folhas? Resgate um cupom no Clube Folha.
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/checkout")}
              style={({ pressed }) => [
                estilos.primario,
                estilos.primarioCheio,
                pressed && estilos.pressionado,
              ]}
            >
              <Text style={estilos.textoPrimario}>
                Continuar para pagamento
              </Text>
            </Pressable>

            <Text style={estilos.nota}>
              Você ganhará {FOLHAS_POR_COMPRA} folhas após a entrega.
            </Text>
            <Text style={estilos.nota}>
              Pagamento protegido. Seu dinheiro fica seguro até a compra ser
              concluída.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function LinhaValor({
  rotulo,
  valor,
  forte,
}: {
  rotulo: string;
  valor: string;
  forte?: boolean;
}) {
  return (
    <View style={estilos.linhaValor}>
      <Text style={[estilos.linhaRotulo, forte && estilos.linhaForte]}>
        {rotulo}
      </Text>
      <Text style={[estilos.linhaNumero, forte && estilos.linhaForte]}>
        {valor}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Estilos                                                             */
/* ------------------------------------------------------------------ */
const estilos = StyleSheet.create({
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
    gap: 6,
    marginTop: 4,
  },
  entregaTitulo: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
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
