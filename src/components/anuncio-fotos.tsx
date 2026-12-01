// Grade de fotos do anúncio: miniaturas com "Capa" e remover, mais o botão de adicionar.
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COR } from "@/constants/reveste";
import { MAX_FOTOS, MAX_MB } from "@/constants/vender";
import type { AnuncioForm } from "@/hooks/use-anuncio-form";

export function AnuncioFotos({ form }: { form: AnuncioForm }) {
  const { fotos } = form.dados;
  return (
    <View style={estilos.fotos}>
      {fotos.map((uri, i) => (
        <View key={uri} style={estilos.fotoBox}>
          <Image
            source={{ uri }}
            style={estilos.foto}
            contentFit="cover"
            transition={200}
          />
          {i === 0 ? <Text style={estilos.capa}>Capa</Text> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remover foto"
            onPress={() => form.removerFoto(uri)}
            style={estilos.remover}
            hitSlop={6}
          >
            <Text style={estilos.removerTexto}>×</Text>
          </Pressable>
        </View>
      ))}
      {fotos.length < MAX_FOTOS ? (
        <Pressable
          accessibilityRole="button"
          onPress={form.escolherFotos}
          disabled={form.processandoFotos}
          style={({ pressed }) => [
            estilos.adicionar,
            pressed && estilos.pressionado,
          ]}
        >
          <Text style={estilos.adicionarTitulo}>{form.processandoFotos ? "Otimizando fotos…" : "+ Adicionar fotos"}</Text>
          <Text style={estilos.adicionarAjuda}>
            JPG ou PNG, até {MAX_MB} MB cada
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fotos: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 14 },
  fotoBox: { width: 96, height: 124, backgroundColor: COR.painel },
  foto: { width: "100%", height: "100%" },
  capa: {
    position: "absolute",
    left: 0,
    bottom: 0,
    backgroundColor: COR.verde,
    color: COR.fundo,
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  remover: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COR.verde,
    alignItems: "center",
    justifyContent: "center",
  },
  removerTexto: { color: COR.fundo, fontSize: 15, lineHeight: 18 },
  adicionar: {
    flexGrow: 1,
    minWidth: 160,
    minHeight: 124,
    borderWidth: 1,
    borderColor: COR.linha,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 12,
  },
  adicionarTitulo: { fontSize: 14, color: COR.texto },
  adicionarAjuda: { fontSize: 11, color: COR.mudo },
  pressionado: { opacity: 0.85 },
});
