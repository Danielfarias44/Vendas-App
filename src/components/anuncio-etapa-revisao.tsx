// Etapa 02 do anúncio: prévia de como a peça vai aparecer e botões de publicar/voltar.
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { Botao, GrupoBotoes } from "@/components/botao";
import { COR, SERIF } from "@/constants/reveste";
import type { AnuncioForm } from "@/hooks/use-anuncio-form";
import { brl } from "@/services/anuncio-service";

export function AnuncioEtapaRevisao({ form }: { form: AnuncioForm }) {
  const { dados, preco, publicando } = form;
  const { fotos, categoria, titulo, descricao } = dados;
  return (
    <>
      <Text style={estilos.secao}>Confira seu anúncio.</Text>
      <Text style={estilos.ajuda}>
        É assim que a peça vai aparecer para quem estiver procurando.
      </Text>

      <View style={estilos.previa}>
        <Image
          source={{ uri: fotos[0] }}
          style={estilos.previaFoto}
          contentFit="cover"
        />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={estilos.previaCategoria}>{categoria}</Text>
          <Text style={estilos.previaTitulo}>{titulo.trim()}</Text>
          <Text style={estilos.previaPreco}>{brl(preco)}</Text>
          <Text style={estilos.ajuda}>
            {fotos.length} {fotos.length === 1 ? "foto" : "fotos"}
          </Text>
        </View>
      </View>

      <Text style={estilos.rotulo}>Descrição</Text>
      <Text style={estilos.descricao}>{descricao.trim()}</Text>

      <GrupoBotoes>
        <Botao
          rotulo={publicando ? "Publicando..." : "Publicar anúncio"}
          onPress={form.publicar}
          desabilitado={publicando}
        />
        <Botao
          rotulo="Voltar e editar"
          onPress={form.voltarParaEdicao}
          secundario
          desabilitado={publicando}
        />
      </GrupoBotoes>
    </>
  );
}

const estilos = StyleSheet.create({
  secao: { fontFamily: SERIF, fontSize: 22, lineHeight: 28, color: COR.texto },
  ajuda: { fontSize: 12, color: COR.mudo, lineHeight: 18, marginTop: 4 },
  rotulo: { fontSize: 12, color: COR.mudo },

  previa: { flexDirection: "row", gap: 16, marginTop: 16, marginBottom: 20 },
  previaFoto: { width: 120, height: 156, backgroundColor: COR.painel },
  previaCategoria: { fontSize: 12, color: COR.mudo },
  previaTitulo: {
    fontFamily: SERIF,
    fontSize: 22,
    lineHeight: 28,
    color: COR.texto,
  },
  previaPreco: { fontSize: 18, fontWeight: "600", color: COR.texto },
  descricao: { fontSize: 14, lineHeight: 21, color: COR.texto, marginTop: 6 },
});
