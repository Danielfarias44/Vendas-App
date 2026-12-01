// Painel lateral de dicas da tela Vender, com as folhas do primeiro desapego.
import { StyleSheet, Text, View } from "react-native";

import { FOLHAS_PRIMEIRO_DESAPEGO } from "@/constants/clube-folha";
import { COR, SERIF } from "@/constants/reveste";

export function AnuncioDicas({ larga }: { larga: boolean }) {
  return (
    <View style={[estilos.dicas, larga && estilos.dicasLarga]}>
      <Text style={estilos.titulo}>Um bom anúncio faz a diferença.</Text>
      <Dica
        titulo="Preço justo, novo ciclo"
        texto="Considere a marca, o estado e o tempo de uso da peça."
      />
      <Text style={estilos.rotulo}>Seu desapego também floresce</Text>
      <Text style={estilos.folhas}>+{FOLHAS_PRIMEIRO_DESAPEGO} folhas</Text>
    </View>
  );
}

function Dica({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={estilos.dicaTitulo}>{titulo}</Text>
      <Text style={estilos.dicaTexto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  dicas: { backgroundColor: COR.painel, padding: 20, gap: 14 },
  dicasLarga: { width: 300 },
  titulo: { fontFamily: SERIF, fontSize: 22, lineHeight: 28, color: COR.texto },
  dicaTitulo: { fontSize: 13, fontWeight: "700", color: COR.texto },
  dicaTexto: { fontSize: 13, lineHeight: 19, color: COR.texto },
  rotulo: {
    fontSize: 10,
    color: COR.mudo,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginTop: 6,
  },
  folhas: { fontFamily: SERIF, fontSize: 28, color: COR.texto },
});
