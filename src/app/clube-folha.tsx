// Clube Folha: tela (só visual). Regras em services/, estado em context/, dados em database/.
// Rota: src/app/clube-folha.tsx  →  router.push('/clube-folha')
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";

import {
    CUPONS,
    PASSOS,
    REGRAS,
    VALIDADE_CUPOM_DIAS,
} from "@/constants/clube-folha";
import { COR, SERIF } from "@/constants/reveste";
import { useClubeFolha } from "@/context/clube-folha-context";
import { useUsuario } from "@/context/usuario-context";
import type { AcaoMissao, Cupom, Missao } from "@/types/clube-folha";

/* Ações de interface (navegar, compartilhar, avisar) */
async function executarAcao(acao: AcaoMissao) {
  switch (acao.tipo) {
    case "rota":
      router.push(acao.destino);
      break;
    case "convidar":
      try {
        // TODO: link de convite real, com código do usuário.
        await Share.share({
          message: "Venha para a Reveste: peças com história e um novo ciclo.",
        });
      } catch {
        Alert.alert("Erro", "Não foi possível abrir o compartilhamento.");
      }
      break;
    case "em-breve":
      Alert.alert("Em breve", acao.mensagem);
      break;
  }
}

/* Tela */
export default function ClubeFolha() {
  const { width } = useWindowDimensions();
  const larga = width >= 768;

  const { usuario } = useUsuario();
  const { carregando, missoes, saldo, proximo, resgatar, recarregar } =
    useClubeFolha();

  // O provider vive no layout raiz: recarrega ao abrir a tela para o saldo não ficar velho.
  useFocusEffect(
    useCallback(() => {
      recarregar();
    }, [recarregar]),
  );

  const meta = proximo?.folhas ?? CUPONS[CUPONS.length - 1].folhas;
  const pct = Math.min(100, Math.round((saldo / meta) * 100));
  const primeiroNome = usuario?.nome?.split(" ")[0] ?? "";

  function confirmarResgate(cupom: Cupom) {
    Alert.alert(
      `Resgatar R$ ${cupom.desconto} OFF`,
      `Serão usadas ${cupom.folhas} folhas do seu saldo. O cupom vale por ${VALIDADE_CUPOM_DIAS} dias.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resgatar",
          onPress: async () => {
            try {
              const r = await resgatar(cupom);
              Alert.alert(
                "Cupom resgatado",
                `Use o código ${r.codigo} no checkout.`,
              );
            } catch {
              Alert.alert(
                "Erro",
                "Não foi possível resgatar agora. Tente novamente.",
              );
            }
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>Seu cuidado faz florescer.</Text>
      <Text style={estilos.subtitulo}>
        Transforme bons hábitos em folhas. E folhas em novos encontros.
      </Text>

      {/* Saldo */}
      <View style={[estilos.saldo, larga && estilos.saldoLargo]}>
        <View style={larga ? estilos.saldoEsq : undefined}>
          <Text style={estilos.saldoRotulo}>
            {primeiroNome ? `Olá, ${primeiroNome}. Seu saldo é` : "Seu saldo é"}
          </Text>
          <View style={estilos.saldoLinha}>
            <Text style={estilos.saldoNumero}>{carregando ? "…" : saldo}</Text>
            <Text style={estilos.saldoUnidade}>folhas</Text>
          </View>
          <Text style={estilos.saldoApoio}>Pequenos gestos, novos ciclos.</Text>
        </View>

        <View style={larga ? estilos.saldoDir : undefined}>
          <Text style={estilos.saldoProximo}>
            {proximo
              ? `Faltam ${proximo.folhas - saldo} folhas para R$ ${proximo.desconto} de desconto.`
              : "Você alcançou o maior cupom. Escolha o seu."}
          </Text>
          <Text style={estilos.saldoApoio}>
            {proximo
              ? `Seu próximo cupom: ${proximo.folhas} folhas`
              : "Todos os cupons disponíveis"}
          </Text>
          <View
            style={estilos.trilho}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: meta,
              now: Math.min(saldo, meta),
            }}
          >
            <View style={[estilos.progresso, { width: `${pct}%` }]} />
          </View>
          <Text style={estilos.saldoApoio}>
            {Math.min(saldo, meta)} / {meta} folhas • Sem tempo, sem comprar por
            pontos.
          </Text>
        </View>
      </View>

      {/* Como funciona */}
      <View style={[estilos.passos, larga && estilos.linhaLarga]}>
        {PASSOS.map((p, i) => (
          <View key={p.titulo} style={[estilos.passo, larga && estilos.coluna]}>
            <Text style={estilos.passoNumero}>
              {String(i + 1).padStart(2, "0")}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={estilos.passoTitulo}>{p.titulo}</Text>
              <Text style={estilos.passoTexto}>{p.texto}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Missões */}
      <Text style={estilos.secao}>Gestos que fazem a diferença.</Text>
      <View style={[estilos.grade, larga && estilos.linhaLarga]}>
        {missoes.map((m, i) => (
          <CartaoMissao key={m.id} missao={m} indice={i + 1} larga={larga} />
        ))}
      </View>

      {/* Cupons */}
      <Text style={estilos.secao}>Suas folhas viram possibilidades.</Text>
      <View style={[estilos.grade, larga && estilos.linhaLarga]}>
        {CUPONS.map((c) => (
          <CartaoCupom
            key={c.folhas}
            cupom={c}
            saldo={saldo}
            larga={larga}
            onResgatar={() => confirmarResgate(c)}
          />
        ))}
      </View>

      {/* Regras */}
      <View style={estilos.regras}>
        <Text style={estilos.regrasTitulo}>
          Bom para você. Melhor quando é consciente.
        </Text>
        {REGRAS.map((r) => (
          <Text key={r} style={estilos.regrasTexto}>
            {r}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

/* Peças pequenas */
function CartaoMissao({
  missao,
  indice,
  larga,
}: {
  missao: Missao;
  indice: number;
  larga: boolean;
}) {
  const { titulo, descricao, folhas, concluida, status, acao } = missao;
  return (
    <View style={[estilos.cartao, larga && estilos.coluna]}>
      <View style={estilos.cartaoTopo}>
        <Text style={estilos.cartaoIndice}>
          {String(indice).padStart(2, "0")}
        </Text>
        <Text style={estilos.cartaoFolhas}>+{folhas} folhas</Text>
      </View>
      <Text style={estilos.cartaoTitulo}>{titulo}</Text>
      <Text style={estilos.cartaoTexto}>{descricao}</Text>

      <View style={estilos.cartaoRodape}>
        {concluida ? (
          <Text style={estilos.concluida}>{status ?? "Concluída"} ✓</Text>
        ) : (
          <>
            {status ? <Text style={estilos.cartaoTexto}>{status}</Text> : null}
            {acao ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => executarAcao(acao)}
                style={({ pressed }) => [
                  estilos.botao,
                  pressed && estilos.pressionado,
                ]}
              >
                <Text style={estilos.botaoTexto}>{acao.rotulo}</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

function CartaoCupom({
  cupom,
  saldo,
  larga,
  onResgatar,
}: {
  cupom: Cupom;
  saldo: number;
  larga: boolean;
  onResgatar: () => void;
}) {
  const disponivel = saldo >= cupom.folhas;
  return (
    <View style={[estilos.cupom, larga && estilos.coluna]}>
      <Text style={estilos.cupomFolhas}>{cupom.folhas} folhas</Text>
      <Text style={estilos.cupomValor}>R$ {cupom.desconto} OFF</Text>
      <Text style={estilos.cartaoTexto}>
        Em compras a partir de R$ {cupom.minimo}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !disponivel }}
        disabled={!disponivel}
        onPress={onResgatar}
        style={({ pressed }) => [
          estilos.botao,
          estilos.cupomBotao,
          !disponivel && estilos.botaoSecundario,
          pressed && estilos.pressionado,
        ]}
      >
        <Text
          style={[
            estilos.botaoTexto,
            !disponivel && estilos.botaoTextoSecundario,
          ]}
        >
          {disponivel
            ? "Resgatar cupom ↗"
            : `Faltam ${cupom.folhas - saldo} folhas`}
        </Text>
      </Pressable>
    </View>
  );
}

/* Estilos */
const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COR.fundo },
  conteudo: { padding: 20, paddingBottom: 48, gap: 16 },

  titulo: { fontFamily: SERIF, fontSize: 34, lineHeight: 42, color: COR.texto },
  subtitulo: { fontSize: 14, lineHeight: 21, color: COR.texto },

  saldo: { backgroundColor: COR.verde, padding: 24, gap: 24, marginTop: 8 },
  saldoLargo: { flexDirection: "row", alignItems: "center", gap: 48 },
  saldoEsq: { width: 240 },
  saldoDir: { flex: 1 },
  saldoRotulo: { fontSize: 12, color: COR.claro },
  saldoLinha: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginVertical: 6,
  },
  saldoNumero: {
    fontSize: 56,
    lineHeight: 64,
    color: COR.fundo,
    fontWeight: "500",
  },
  saldoUnidade: { fontSize: 18, color: COR.fundo },
  saldoApoio: { fontSize: 12, lineHeight: 18, color: COR.claro },
  saldoProximo: {
    fontFamily: SERIF,
    fontSize: 22,
    lineHeight: 30,
    color: COR.fundo,
    marginBottom: 6,
  },
  trilho: { height: 6, backgroundColor: COR.trilho, marginVertical: 10 },
  progresso: { height: 6, backgroundColor: COR.claro },

  passos: { gap: 12, marginTop: 8 },
  passo: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  passoNumero: { fontFamily: SERIF, fontSize: 22, color: COR.destaque },
  passoTitulo: { fontSize: 14, fontWeight: "600", color: COR.texto },
  passoTexto: { fontSize: 12, lineHeight: 18, color: COR.mudo },

  secao: {
    fontFamily: SERIF,
    fontSize: 26,
    lineHeight: 34,
    color: COR.texto,
    marginTop: 20,
  },
  grade: { gap: 12 },
  linhaLarga: { flexDirection: "row", flexWrap: "wrap" },
  coluna: { flexBasis: "31%", flexGrow: 1 },

  cartao: {
    backgroundColor: COR.branco,
    borderWidth: 1,
    borderColor: COR.linha,
    padding: 18,
    gap: 6,
    minHeight: 170,
  },
  cartaoTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  cartaoIndice: { fontSize: 11, color: COR.mudo },
  cartaoFolhas: { fontSize: 13, fontWeight: "600", color: COR.texto },
  cartaoTitulo: {
    fontFamily: SERIF,
    fontSize: 20,
    lineHeight: 26,
    color: COR.texto,
  },
  cartaoTexto: { fontSize: 12, lineHeight: 18, color: COR.mudo },
  cartaoRodape: { marginTop: "auto", paddingTop: 12, gap: 8 },
  concluida: { fontSize: 12, color: COR.texto },

  cupom: { backgroundColor: COR.painel, padding: 20, gap: 8 },
  cupomFolhas: { fontSize: 11, color: COR.mudo },
  cupomValor: {
    fontSize: 30,
    lineHeight: 38,
    color: COR.texto,
    fontWeight: "500",
  },
  cupomBotao: { marginTop: 12 },

  botao: {
    backgroundColor: COR.verde,
    borderWidth: 1,
    borderColor: COR.verde,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  botaoSecundario: { backgroundColor: "transparent", borderColor: COR.texto },
  botaoTexto: { color: COR.fundo, fontSize: 13, fontWeight: "500" },
  botaoTextoSecundario: { color: COR.texto },
  pressionado: { opacity: 0.85 },

  regras: {
    marginTop: 20,
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: COR.linha,
    paddingTop: 16,
  },
  regrasTitulo: {
    fontFamily: SERIF,
    fontSize: 18,
    lineHeight: 26,
    color: COR.destaque,
  },
  regrasTexto: { fontSize: 11, lineHeight: 17, color: COR.mudo },
});
