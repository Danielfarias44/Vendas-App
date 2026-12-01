// Carrinho: itens do banco (useCarrinho), entrega por CEP (BrasilAPI), total e botão → /checkout.
// Segue o padrão da TelaPlanejada: tokens de @/constants/tema, etiqueta + título (header), conteúdo centralizado.
// Cupom: vem dos cupons resgatados no Clube Folha (useClubeFolha); o desconto é abatido do total.
import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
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

import { consultarCep, mensagemDeErroApi, type EnderecoCep } from "@/api";
import { BarraBusca } from "@/components/barra-busca";
import { EstadoCarregando } from "@/components/estado-carregando";
import { EstadoErro } from "@/components/estado-erro";
import { FOLHAS_POR_COMPRA } from "@/constants/clube-folha";
import { FRETE_PADRAO, PRAZO_FRETE } from "@/constants/frete";
import { Cores, Fontes } from "@/constants/tema";
import { useCarrinho } from "@/context/carrinho-context";
import { useClubeFolha } from "@/context/clube-folha-context";
import { useUsuario } from "@/context/usuario-context";

// TODO(tema): estes tokens ainda não existem em Cores (tema.ts). Trocar pelos nomes reais, ou adicionar lá.
const Extra = {
  painel: "#E8E3D6", // bege do resumo do pedido
  linha: "#DDD8CB", // bordas
  mudo: "#6B7068", // texto secundário
  branco: "#FBFAF6", // fundo de campos
  erro: "#9A3B2E",
};

const brl = (valor: number) =>
  `R$ ${valor
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

const formatarCep = (digitos: string) =>
  `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
const rotuloCategoria = (categoria: string) => categoria.replace(/-/g, " ");

/** Procura um CEP dentro do texto livre do endereço do usuário. */
function extrairCep(texto?: string): string | null {
  const achado = texto?.match(/\b(\d{5})-?(\d{3})\b/);
  return achado ? achado[1] + achado[2] : null;
}

type ResultadoCep = {
  cep: string; // 8 dígitos consultados
  endereco: EnderecoCep | null;
  erro: string | null;
};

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
  const { usuario } = useUsuario();
  const {
    saldo,
    cuponsDisponiveis,
    cupomAplicado,
    aplicarCupom: validarEAplicarCupom,
    removerCupom,
    descontoDoCupom,
  } = useClubeFolha();

  const [busca, setBusca] = useState("");
  const [codigoCupom, setCodigoCupom] = useState("");
  const [erroCupom, setErroCupom] = useState<string | null>(null);

  // CEP: o escolhido na tela tem prioridade; senão tenta o CEP que consta no endereço do usuário.
  const cepDoUsuario = useMemo(
    () => extrairCep(usuario?.endereco),
    [usuario?.endereco],
  );
  const [cepEscolhido, setCepEscolhido] = useState<string | null>(null);
  const cepAtivo = cepEscolhido ?? cepDoUsuario;
  const [resultadoCep, setResultadoCep] = useState<ResultadoCep | null>(null);
  const [editandoCep, setEditandoCep] = useState(false);
  const [cepDigitado, setCepDigitado] = useState("");
  const [erroCepEntrada, setErroCepEntrada] = useState<string | null>(null);

  // Consulta o CEP na BrasilAPI. setState só em callbacks assíncronos (regra set-state-in-effect).
  useEffect(() => {
    if (!cepAtivo) return;
    let cancelado = false;
    consultarCep(cepAtivo)
      .then((endereco) => {
        if (!cancelado)
          setResultadoCep({ cep: cepAtivo, endereco, erro: null });
      })
      .catch((e: unknown) => {
        if (!cancelado)
          setResultadoCep({
            cep: cepAtivo,
            endereco: null,
            erro: mensagemDeErroApi(e),
          });
      });
    return () => {
      cancelado = true;
    };
  }, [cepAtivo]);

  const resultadoAtual =
    resultadoCep && resultadoCep.cep === cepAtivo ? resultadoCep : null;
  const endereco = resultadoAtual?.endereco ?? null;
  const erroCep = resultadoAtual?.erro ?? null;
  const consultandoCep = cepAtivo !== null && resultadoAtual === null;

  // Filtro da barra de busca (só afeta a lista; o resumo considera o carrinho inteiro).
  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo
      ? itens.filter((i) => i.produto.titulo.toLowerCase().includes(termo))
      : itens;
  }, [itens, busca]);

  const frete = endereco ? FRETE_PADRAO : null;
  // Desconto do cupom do Clube Folha: abate só do valor das peças e é 0 se o mínimo não for atingido.
  const desconto = descontoDoCupom(subtotal);
  const totalFinal = subtotal + (frete ?? 0) - desconto;
  const podeContinuar = endereco !== null;
  // Cupom aplicado, mas o carrinho caiu abaixo do mínimo exigido (ex.: removeu uma peça).
  const abaixoDoMinimo = cupomAplicado !== null && desconto === 0;

  function confirmarCep() {
    const digitos = cepDigitado.replace(/\D/g, "");
    if (digitos.length !== 8) {
      setErroCepEntrada("Informe os 8 dígitos do CEP.");
      return;
    }
    setErroCepEntrada(null);
    setCepEscolhido(digitos);
    setEditandoCep(false);
  }

  function aplicarCupom(codigo: string = codigoCupom) {
    const resultado = validarEAplicarCupom(codigo, subtotal);
    if (!resultado.ok) {
      setErroCupom(resultado.motivo);
      return;
    }
    setErroCupom(null);
    setCodigoCupom("");
  }

  function retirarCupom() {
    removerCupom();
    setErroCupom(null);
  }

  function moverParaFavoritos() {
    // TODO: favoritos-repository (adicionar favorito) + remover(produto.id) do carrinho.
    Alert.alert("Em breve", "Favoritos ainda não está disponível neste fluxo.");
  }

  function abrirClubeFolha() {
    router.push("/clube-folha");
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
              visiveis.map(({ produto, quantidade }) => {
                const detalhes = [
                  produto.marca,
                  produto.tamanho,
                  produto.estado,
                ]
                  .filter(Boolean)
                  .join(" • ");
                return (
                  <View key={produto.id} style={estilos.item}>
                    <Image
                      source={{ uri: produto.thumbnail }}
                      style={estilos.foto}
                      contentFit="cover"
                      transition={200}
                    />
                    <View style={estilos.itemInfo}>
                      <Text style={estilos.categoria}>
                        {rotuloCategoria(produto.categoria)}
                      </Text>
                      <Text style={estilos.nomeItem} numberOfLines={2}>
                        {produto.titulo}
                      </Text>
                      {detalhes ? (
                        <Text style={estilos.detalhes}>{detalhes}</Text>
                      ) : null}
                      <Text style={estilos.precoItem}>
                        {brl(produto.preco)}
                      </Text>

                      <View style={estilos.quantidade}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Diminuir quantidade"
                          hitSlop={8}
                          onPress={() =>
                            alterarQuantidade(produto.id, quantidade - 1)
                          }
                          style={({ pressed }) =>
                            pressed && estilos.pressionado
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
                          style={({ pressed }) =>
                            pressed && estilos.pressionado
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
                );
              })
            )}

            {/* Entrega */}
            <View style={estilos.entrega}>
              {consultandoCep ? (
                <Text style={estilos.detalhes}>Consultando CEP…</Text>
              ) : endereco && cepAtivo ? (
                <>
                  <Text style={estilos.entregaTitulo}>
                    Entrega em {endereco.cidade}/{endereco.estado} —{" "}
                    {formatarCep(cepAtivo)}
                  </Text>
                  <Text style={estilos.detalhes}>
                    {endereco.rua}, {endereco.bairro}
                  </Text>
                  <Text style={estilos.detalhes}>
                    Frete padrão: {brl(FRETE_PADRAO)} • {PRAZO_FRETE}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={estilos.entregaTitulo}>
                    Informe seu CEP para calcular a entrega
                  </Text>
                  {erroCep ? <Text style={estilos.erro}>{erroCep}</Text> : null}
                </>
              )}

              {editandoCep ? (
                <View style={estilos.cepLinha}>
                  <TextInput
                    value={cepDigitado}
                    onChangeText={setCepDigitado}
                    placeholder="00000-000"
                    placeholderTextColor={Extra.mudo}
                    keyboardType="number-pad"
                    maxLength={9}
                    style={estilos.cepInput}
                    onSubmitEditing={confirmarCep}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={confirmarCep}
                    hitSlop={8}
                  >
                    <Text style={estilos.cupomAplicar}>Consultar</Text>
                  </Pressable>
                </View>
              ) : null}
              {erroCepEntrada ? (
                <Text style={estilos.erro}>{erroCepEntrada}</Text>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={() => setEditandoCep((v) => !v)}
                hitSlop={8}
              >
                <Text style={estilos.acao}>
                  {editandoCep
                    ? "Cancelar"
                    : cepAtivo
                      ? "Alterar CEP"
                      : "Informar CEP"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Coluna direita: resumo */}
          <View style={[estilos.resumo, larga && estilos.resumoLargo]}>
            <Text accessibilityRole="header" style={estilos.resumoTitulo}>
              Resumo do pedido
            </Text>

            <LinhaValor rotulo="Subtotal" valor={brl(subtotal)} />
            <LinhaValor
              rotulo="Frete"
              valor={frete === null ? "A calcular" : brl(frete)}
            />
            <LinhaValor
              rotulo={
                cupomAplicado
                  ? `Descontos (${cupomAplicado.codigo})`
                  : "Descontos"
              }
              valor={desconto > 0 ? `− ${brl(desconto)}` : "—"}
            />
            <View style={estilos.divisor} />
            <LinhaValor rotulo="Total" valor={brl(totalFinal)} forte />

            {/* Cupom do Clube Folha */}
            {cupomAplicado ? (
              <>
                <View style={estilos.cupomAtivo}>
                  <Text style={estilos.cupomAtivoTexto}>
                    Cupom {cupomAplicado.codigo} aplicado
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={retirarCupom}
                    hitSlop={8}
                  >
                    <Text style={estilos.cupomAplicar}>Remover</Text>
                  </Pressable>
                </View>
                {abaixoDoMinimo ? (
                  <Text style={estilos.erro}>
                    Este cupom vale em compras a partir de R${" "}
                    {cupomAplicado.minimo}. O desconto volta quando a sacola
                    atingir esse valor.
                  </Text>
                ) : null}
              </>
            ) : (
              <>
                <View style={estilos.cupom}>
                  <TextInput
                    value={codigoCupom}
                    onChangeText={setCodigoCupom}
                    placeholder="Seu cupom"
                    placeholderTextColor={Extra.mudo}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={estilos.cupomInput}
                    onSubmitEditing={() => aplicarCupom()}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => aplicarCupom()}
                    hitSlop={8}
                  >
                    <Text style={estilos.cupomAplicar}>Aplicar</Text>
                  </Pressable>
                </View>
                {erroCupom ? (
                  <Text style={estilos.erro}>{erroCupom}</Text>
                ) : null}

                {cuponsDisponiveis.length > 0 ? (
                  <View style={estilos.cuponsLista}>
                    <Text style={estilos.nota}>
                      Seus cupons do Clube Folha:
                    </Text>
                    {cuponsDisponiveis.map((c) => (
                      <Pressable
                        key={c.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Aplicar cupom ${c.codigo}`}
                        onPress={() => aplicarCupom(c.codigo)}
                        style={({ pressed }) => [
                          estilos.cupomOpcao,
                          pressed && estilos.pressionado,
                        ]}
                      >
                        <Text style={estilos.cupomOpcaoTitulo}>
                          R$ {c.desconto} OFF • {c.codigo}
                        </Text>
                        <Text style={estilos.nota}>
                          Compras a partir de R$ {c.minimo} • válido até{" "}
                          {new Date(c.expiraEm).toLocaleDateString("pt-BR")}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </>
            )}

            <Pressable accessibilityRole="link" onPress={abrirClubeFolha}>
              <Text style={estilos.link}>
                Você tem {saldo} {saldo === 1 ? "folha" : "folhas"}. Resgate um
                cupom no Clube Folha.
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !podeContinuar }}
              disabled={!podeContinuar}
              onPress={() => router.push("/checkout")}
              style={({ pressed }) => [
                estilos.primario,
                estilos.primarioCheio,
                !podeContinuar && estilos.desabilitado,
                pressed && estilos.pressionado,
              ]}
            >
              <Text style={estilos.textoPrimario}>
                Continuar para pagamento
              </Text>
            </Pressable>
            {!podeContinuar && !consultandoCep ? (
              <Text style={estilos.nota}>
                Informe um CEP válido para continuar.
              </Text>
            ) : null}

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
