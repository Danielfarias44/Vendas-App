// Checkout de demonstração: registra pedido local, baixa estoque único e cupom atomicamente.
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { EstadoCarregando } from "@/components/estado-carregando";
import { FOLHAS_POR_COMPRA } from "@/constants/clube-folha";
import { FRETE_PADRAO, PRAZO_FRETE } from "@/constants/frete";
import { Cores, Fontes } from "@/constants/tema";
import { useCarrinho } from "@/context/carrinho-context";
import { useClubeFolha } from "@/context/clube-folha-context";
import { finalizarPedido } from "@/database/pedidos-repository";
import { criarPedido } from "@/services/pedido-service";
import type { FormaPagamento } from "@/types/pedido";

const Extra = {
  painel: "#E8E3D6",
  linha: "#DDD8CB",
  mudo: "#6B7068",
  branco: "#FBFAF6",
};

const brl = (valor: number) =>
  `R$ ${valor
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

const FORMAS: { valor: FormaPagamento; rotulo: string; ajuda: string }[] = [
  { valor: "pix", rotulo: "Pix (demonstração)", ajuda: "Sem cobrança real" },
  { valor: "cartao", rotulo: "Cartão (demonstração)", ajuda: "Nenhum dado de cartão será pedido" },
  { valor: "boleto", rotulo: "Boleto (demonstração)", ajuda: "Nenhum boleto será emitido" },
];

export default function TelaCheckout() {
  const router = useRouter();
  const { cep: cepParam } = useLocalSearchParams<{ cep?: string }>();
  const cep = Array.isArray(cepParam) ? cepParam[0] : cepParam;
  const {
    itens,
    total: subtotal,
    quantidadeTotal,
    carregando,
    sincronizarVazio,
  } = useCarrinho();
  const { cupomAplicado, descontoDoCupom, recarregar: recarregarClube } = useClubeFolha();

  const [forma, setForma] = useState<FormaPagamento>("pix");
  const [pagando, setPagando] = useState(false);
  const [finalizado, setFinalizado] = useState(false); // evita piscar "sacola vazia" ao esvaziar
  const enviando = useRef(false);

  if (!cep || !/^\d{8}$/.test(cep)) {
    return (
      <View style={estilos.centro}>
        <Text accessibilityRole="header" style={estilos.titulo}>Confirme seu CEP</Text>
        <Text style={estilos.nota}>Volte à sacola e confirme o endereço de entrega antes de continuar.</Text>
        <Link href="/(tabs)/carrinho" style={estilos.link}>Voltar à sacola</Link>
      </View>
    );
  }

  // O carrinho só libera "Continuar" com CEP válido, então o frete padrão sempre se aplica aqui.
  const frete = FRETE_PADRAO;
  const desconto = descontoDoCupom(subtotal);
  const total = subtotal + frete - desconto;

  async function pagar() {
    if (pagando || enviando.current) return;
    enviando.current = true;
    setPagando(true);
    try {
      const pedido = criarPedido({
        itens,
        total,
        formaPagamento: forma,
        frete,
        desconto,
        cupomCodigo: cupomAplicado?.codigo,
      });
      await finalizarPedido(pedido, desconto > 0 ? cupomAplicado?.id : undefined);
      sincronizarVazio();
      void recarregarClube();

      setFinalizado(true);
      router.replace({
        pathname: "/pedido-confirmado",
        params: { id: pedido.id },
      });
    } catch (erro) {
      Alert.alert(
        "Erro",
        `${erro instanceof Error ? erro.message : "Não foi possível registrar o pedido."} A sacola foi mantida; atualize e tente novamente.`,
      );
    } finally {
      setPagando(false);
      enviando.current = false;
    }
  }

  if (carregando || finalizado) {
    return (
      <View style={estilos.centro}>
        <EstadoCarregando />
      </View>
    );
  }

  if (itens.length === 0) {
    return (
      <View style={estilos.centro}>
        <Text accessibilityRole="header" style={estilos.titulo}>
          Sua sacola está vazia
        </Text>
        <Link href="/(tabs)" style={estilos.link}>
          Ver novidades
        </Link>
      </View>
    );
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <View style={estilos.limite}>
        <Text style={estilos.etiqueta}>REVESTE / CHECKOUT</Text>
        <Text accessibilityRole="header" style={estilos.titulo}>
          Finalizar pedido
        </Text>

        {/* Peças */}
        <Text style={estilos.rotulo}>
          {quantidadeTotal} {quantidadeTotal === 1 ? "peça" : "peças"}
        </Text>
        {itens.map(({ produto, quantidade }) => (
          <View key={produto.id} style={estilos.itemLinha}>
            <Text style={estilos.itemNome} numberOfLines={2}>
              {quantidade > 1 ? `${quantidade}× ` : ""}
              {produto.titulo}
            </Text>
            <Text style={estilos.itemPreco}>
              {brl(produto.preco * quantidade)}
            </Text>
          </View>
        ))}

        {/* Forma de pagamento */}
        <Text style={[estilos.rotulo, estilos.espaco]}>FORMA DE PAGAMENTO SIMULADA</Text>
        <View style={estilos.formas}>
          {FORMAS.map((f) => {
            const ativa = forma === f.valor;
            return (
              <Pressable
                key={f.valor}
                accessibilityRole="radio"
                accessibilityState={{ selected: ativa }}
                onPress={() => setForma(f.valor)}
                style={[estilos.forma, ativa && estilos.formaAtiva]}
              >
                <Text
                  style={[
                    estilos.formaRotulo,
                    ativa && estilos.formaRotuloAtiva,
                  ]}
                >
                  {f.rotulo}
                </Text>
                <Text
                  style={[
                    estilos.formaAjuda,
                    ativa && estilos.formaRotuloAtiva,
                  ]}
                >
                  {f.ajuda}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Resumo */}
        <View style={estilos.resumo}>
          <Text accessibilityRole="header" style={estilos.resumoTitulo}>
            Resumo do pedido
          </Text>
          <LinhaValor rotulo="Subtotal" valor={brl(subtotal)} />
          <LinhaValor rotulo={`Frete • ${PRAZO_FRETE}`} valor={brl(frete)} />
          <LinhaValor
            rotulo={
              cupomAplicado
                ? `Descontos (${cupomAplicado.codigo})`
                : "Descontos"
            }
            valor={desconto > 0 ? `− ${brl(desconto)}` : "—"}
          />
          <View style={estilos.divisor} />
          <LinhaValor rotulo="Total" valor={brl(total)} forte />

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: pagando }}
            disabled={pagando}
            onPress={pagar}
            style={({ pressed }) => [
              estilos.primario,
              (pressed || pagando) && estilos.pressionado,
            ]}
          >
            <Text style={estilos.textoPrimario}>
              {pagando ? "Registrando..." : `Registrar pedido • ${brl(total)}`}
            </Text>
          </Pressable>

          <Text style={estilos.nota}>
            Você ganhará {FOLHAS_POR_COMPRA} folhas ao registrar este pedido de demonstração.
          </Text>
          <Text style={estilos.nota}>
            Protótipo acadêmico: esta confirmação é local e não realiza cobrança nem envia dados a uma instituição financeira.
          </Text>
        </View>

        <Link href="/(tabs)/carrinho" style={estilos.link}>
          ← Voltar à sacola
        </Link>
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

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  conteudo: { paddingHorizontal: 24, paddingVertical: 40 },
  centro: {
    flex: 1,
    backgroundColor: Cores.offWhite,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  limite: { width: "100%", maxWidth: 640, alignSelf: "center" },

  etiqueta: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
    letterSpacing: 1.2,
  },
  titulo: {
    marginTop: 18,
    marginBottom: 20,
    color: Cores.floresta,
    fontFamily: Fontes.titulo,
    fontSize: 36,
    lineHeight: 44,
  },
  rotulo: {
    color: Extra.mudo,
    fontFamily: Fontes.textoSemibold,
    fontSize: 12,
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  espaco: { marginTop: 28 },

  itemLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Extra.linha,
  },
  itemNome: {
    flex: 1,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 14,
  },
  itemPreco: {
    color: Cores.carvao,
    fontFamily: Fontes.textoSemibold,
    fontSize: 14,
  },

  formas: { gap: 10 },
  forma: {
    borderWidth: 1,
    borderColor: Extra.linha,
    backgroundColor: Extra.branco,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
  },
  formaAtiva: { backgroundColor: Cores.floresta, borderColor: Cores.floresta },
  formaRotulo: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
  },
  formaAjuda: { color: Extra.mudo, fontFamily: Fontes.texto, fontSize: 12 },
  formaRotuloAtiva: { color: Cores.offWhite },

  resumo: {
    backgroundColor: Extra.painel,
    padding: 20,
    gap: 14,
    marginTop: 28,
  },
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
    gap: 12,
  },
  linhaRotulo: {
    flex: 1,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 14,
  },
  linhaNumero: { color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 15 },
  linhaForte: { fontFamily: Fontes.textoSemibold, fontSize: 16 },
  divisor: { height: 1, backgroundColor: Extra.linha },

  primario: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Cores.floresta,
    marginTop: 6,
  },
  textoPrimario: {
    color: Cores.offWhite,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
  },
  pressionado: { opacity: 0.72 },
  nota: {
    color: Extra.mudo,
    fontFamily: Fontes.texto,
    fontSize: 12,
    lineHeight: 18,
  },

  link: {
    marginTop: 20,
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
    textDecorationLine: "underline",
  },
});
