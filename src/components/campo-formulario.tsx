// Rótulo + campo + mensagem de erro, e a mensagem de erro avulsa.
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { COR } from "@/constants/reveste";

export function MensagemErro({ texto }: { texto: string | null }) {
  return texto ? <Text style={estilos.erro}>{texto}</Text> : null;
}

export function Campo({
  rotulo,
  erro,
  children,
}: {
  rotulo: string;
  erro?: string | null;
  children: ReactNode;
}) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      {children}
      <MensagemErro texto={erro ?? null} />
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { marginTop: 16, gap: 6 },
  rotulo: { fontSize: 12, color: COR.mudo },
  erro: { fontSize: 12, color: COR.erro, marginTop: 4 },
});
