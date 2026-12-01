// Botão da identidade Reveste (cheio ou contornado) e a linha que agrupa botões.
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COR } from "@/constants/reveste";

type Props = {
  rotulo: string;
  onPress: () => void;
  secundario?: boolean; // contornado, sem preenchimento
  desabilitado?: boolean;
};

export function Botao({ rotulo, onPress, secundario, desabilitado }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.botao,
        secundario && estilos.secundario,
        (pressed || desabilitado) && estilos.pressionado,
      ]}
    >
      <Text style={[estilos.texto, secundario && estilos.textoSecundario]}>
        {rotulo}
      </Text>
    </Pressable>
  );
}

export function GrupoBotoes({ children }: { children: ReactNode }) {
  return <View style={estilos.grupo}>{children}</View>;
}

const estilos = StyleSheet.create({
  grupo: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 28 },
  botao: {
    backgroundColor: COR.verde,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: COR.verde,
  },
  secundario: { backgroundColor: "transparent", borderColor: COR.texto },
  texto: { color: COR.fundo, fontSize: 14, fontWeight: "500" },
  textoSecundario: { color: COR.texto },
  pressionado: { opacity: 0.85 },
});
