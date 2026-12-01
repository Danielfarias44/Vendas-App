// Vender: anúncio em 2 etapas (01 Detalhes da peça → 02 Revisar e publicação).
// Só layout: estado em hooks/use-anuncio-form.ts, regras em services/anuncio-service.ts,
// etapas e peças em components/anuncio-*.tsx.
// Rota: src/app/vender.tsx  →  router.push('/vender')
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { AnuncioDicas } from "@/components/anuncio-dicas";
import { AnuncioEtapaDetalhes } from "@/components/anuncio-etapa-detalhes";
import { AnuncioEtapaRevisao } from "@/components/anuncio-etapa-revisao";
import { COR, SERIF } from "@/constants/reveste";
import { useAnuncioForm } from "@/hooks/use-anuncio-form";

export default function TelaVender() {
  const { width } = useWindowDimensions();
  const larga = width >= 768;
  const form = useAnuncioForm();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={estilos.tela}
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={estilos.titulo}>Dê espaço para novos ciclos.</Text>
        <Text style={estilos.subtitulo}>
          Desapegue do que está parado. Alguém está procurando exatamente essa
          peça.
        </Text>

        <View style={estilos.etapas}>
          <Text style={[estilos.etapa, form.etapa === 1 && estilos.etapaAtiva]}>
            01 Detalhes da peça
          </Text>
          <Text style={[estilos.etapa, form.etapa === 2 && estilos.etapaAtiva]}>
            02 Revisar e publicação
          </Text>
        </View>

        <View style={[estilos.colunas, larga && estilos.colunasLarga]}>
          <View style={larga ? estilos.colunaPrincipal : undefined}>
            {form.etapa === 1 ? (
              <AnuncioEtapaDetalhes form={form} />
            ) : (
              <AnuncioEtapaRevisao form={form} />
            )}
          </View>
          <AnuncioDicas larga={larga} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COR.fundo },
  conteudo: { padding: 20, paddingBottom: 48, gap: 12 },

  titulo: { fontFamily: SERIF, fontSize: 32, lineHeight: 40, color: COR.texto },
  subtitulo: { fontSize: 14, color: COR.texto, lineHeight: 21 },
  etapas: { flexDirection: "row", gap: 20, marginVertical: 8 },
  etapa: { fontSize: 12, color: COR.mudo },
  etapaAtiva: { color: COR.texto, fontWeight: "700" },

  colunas: { gap: 24 },
  colunasLarga: { flexDirection: "row", alignItems: "flex-start" },
  colunaPrincipal: { flex: 1 },
});
