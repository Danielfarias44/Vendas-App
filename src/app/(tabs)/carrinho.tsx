// Carrinho: lista de itens (useCarrinho), total e botão "Continuar para pagamento" → /checkout.
// Usa: ErrorBoundary (erro de renderização), EstadoCarregando, EstadoErro e BarraBusca (filtra itens do carrinho).
// Visual: Reveste (verde profundo + bege, títulos serifados).
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import { BarraBusca } from "@/components/barra-busca";
import { ErrorBoundary } from "@/components/error-boundary";
import { EstadoCarregando } from "@/components/estado-carregando";
import { EstadoErro } from "@/components/estado-erro";
import { useCarrinho } from "@/context/carrinho-context";

/* ------------------------------------------------------------------ */
/* Tokens                                                              */
/* ------------------------------------------------------------------ */
const COR = {
  fundo: "#F7F5F0",
  painel: "#E8E3D6",
  verde: "#243B2F",
  texto: "#243B2F",
  mudo: "#6B7068",
  linha: "#DDD8CB",
  branco: "#FBFAF6",
  erro: "#9A3B2E",
};

const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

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
/* Tela (exportada): protegida por ErrorBoundary                       */
/* ------------------------------------------------------------------ */
export default function TelaCarrinho() {
  return (
    <ErrorBoundary>
      <ConteudoCarrinho />
    </ErrorBoundary>
  );
}

function ConteudoCarrinho() {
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
  const { width } = useWindowDimensions();
  const larga = width >= 768;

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
      <View style={estilos.vazio}>
        <Text style={estilos.tituloVazio}>Seu carrinho está vazio</Text>
        <Text style={estilos.textoVazio}>
          Peças com história esperam por você. Explore as novidades e salve as
          que gostar.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/vender")}
          style={({ pressed }) => [
            estilos.botao,
            estilos.botaoVazio,
            pressed && estilos.pressionado,
          ]}
        >
          <Text style={estilos.botaoTexto}>Ver novidades</Text>
        </Pressable>
      </View>
    );
  }

  /* ----------------------------- Cheio ------------------------------ */
  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={estilos.titulo}>Sua próxima história começa aqui.</Text>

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
          <Text style={estilos.resumoTitulo}>Resumo do pedido</Text>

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
              placeholderTextColor={COR.mudo}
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
              estilos.botao,
              pressed && estilos.pressionado,
            ]}
          >
            <Text style={estilos.botaoTexto}>Continuar para pagamento</Text>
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
  tela: { flex: 1, backgroundColor: COR.fundo },
  conteudo: { padding: 20, paddingBottom: 40, gap: 20 },
  centro: {
    flex: 1,
    backgroundColor: COR.fundo,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  titulo: { fontFamily: SERIF, fontSize: 30, lineHeight: 38, color: COR.texto },
  rotulo: {
    fontSize: 12,
    color: COR.mudo,
    marginBottom: 12,
    letterSpacing: 0.3,
  },

  colunas: { gap: 24 },
  colunasLarga: { flexDirection: "row", alignItems: "flex-start" },
  colunaEsq: { flex: 1 },

  busca: {
    borderWidth: 1,
    borderColor: COR.linha,
    backgroundColor: COR.branco,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
  },
  semResultado: { fontSize: 14, color: COR.mudo, marginBottom: 20 },

  item: { flexDirection: "row", gap: 16, marginBottom: 20 },
  foto: { width: 110, height: 140, backgroundColor: COR.painel },
  itemInfo: { flex: 1, gap: 4 },
  categoria: { fontSize: 12, color: COR.mudo, textTransform: "capitalize" },
  nomeItem: {
    fontFamily: SERIF,
    fontSize: 20,
    lineHeight: 26,
    color: COR.texto,
  },
  detalhes: { fontSize: 13, color: COR.mudo, lineHeight: 19 },
  precoItem: {
    fontSize: 17,
    fontWeight: "600",
    color: COR.texto,
    marginTop: 4,
  },
  quantidade: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: COR.linha,
    marginTop: 8,
  },
  qtdBotao: {
    fontSize: 18,
    color: COR.texto,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  qtdNumero: {
    fontSize: 14,
    color: COR.texto,
    minWidth: 24,
    textAlign: "center",
  },
  acoesItem: { flexDirection: "row", gap: 20, marginTop: 8 },
  acao: { fontSize: 12, color: COR.texto, textDecorationLine: "underline" },

  entrega: {
    borderWidth: 1,
    borderColor: COR.linha,
    padding: 16,
    gap: 6,
    marginTop: 4,
  },
  entregaTitulo: { fontSize: 15, fontWeight: "500", color: COR.texto },

  resumo: { backgroundColor: COR.painel, padding: 20, gap: 14 },
  resumoLargo: { width: 340 },
  resumoTitulo: {
    fontFamily: SERIF,
    fontSize: 24,
    color: COR.texto,
    marginBottom: 4,
  },

  linhaValor: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  linhaRotulo: { fontSize: 14, color: COR.texto },
  linhaNumero: { fontSize: 15, fontWeight: "500", color: COR.texto },
  linhaForte: { fontWeight: "700", fontSize: 16 },
  divisor: { height: 1, backgroundColor: COR.linha },

  cupom: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COR.branco,
    paddingHorizontal: 14,
    height: 46,
  },
  cupomInput: { flex: 1, fontSize: 13, color: COR.texto },
  cupomAplicar: { fontSize: 13, color: COR.texto },
  erro: { fontSize: 12, color: COR.erro },
  link: { fontSize: 12, color: COR.texto, textDecorationLine: "underline" },

  botao: {
    backgroundColor: COR.verde,
    paddingVertical: 15,
    alignItems: "center",
  },
  botaoTexto: { color: COR.fundo, fontSize: 14, fontWeight: "500" },
  pressionado: { opacity: 0.85 },
  nota: { fontSize: 12, color: COR.mudo, lineHeight: 18 },

  vazio: {
    flex: 1,
    backgroundColor: COR.fundo,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  tituloVazio: {
    fontFamily: SERIF,
    fontSize: 28,
    color: COR.texto,
    textAlign: "center",
  },
  textoVazio: {
    fontSize: 14,
    color: COR.mudo,
    textAlign: "center",
    lineHeight: 21,
    maxWidth: 320,
  },
  botaoVazio: { paddingHorizontal: 32, marginTop: 8 },
});
