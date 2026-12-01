// Paleta e fonte da identidade Reveste (verde, bege, laranja), usadas por Vender e Clube Folha.
// O tema.ts atual ainda é azul/branco; quando a equipe migrar, é só apontar este arquivo para ele.
import { Platform } from "react-native";

export const COR = {
  fundo: "#F7F5F0",
  painel: "#E8E3D6",
  verde: "#243B2F",
  texto: "#243B2F",
  mudo: "#6B7068",
  linha: "#DDD8CB",
  branco: "#FBFAF6",
  erro: "#9A3B2E",
  destaque: "#C4552D", // laranja dos números (01, 02, 03)
  trilho: "#4A6154", // fundo da barra de progresso (sobre o verde)
  claro: "#E8E3D6", // texto secundário sobre o verde
};

export const SERIF = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});
