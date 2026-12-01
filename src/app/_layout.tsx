import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { PlayfairDisplay_400Regular } from "@expo-google-fonts/playfair-display/400Regular";
import { PlayfairDisplay_600SemiBold } from "@expo-google-fonts/playfair-display/600SemiBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";

import { EstadoErro } from "@/components/estado-erro";
import { LimiteDeErro } from "@/components/limite-de-erro";
import { Cores } from "@/constants/tema";
import { CarrinhoProvider } from "@/context/carrinho-context";
import { ClubeFolhaProvider } from "@/context/clube-folha-context";
import { UsuarioProvider } from "@/context/usuario-context";
import { iniciarBanco } from "@/database/db";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontesCarregadas, erroFontes] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    PlayfairDisplay_400Regular,
    PlayfairDisplay_600SemiBold,
  });
  const [bancoPronto, setBancoPronto] = useState(false);
  const [erroBanco, setErroBanco] = useState(false);

  const prepararBanco = useCallback(async () => {
    setErroBanco(false);
    if (Platform.OS === "web") {
      setBancoPronto(true);
      return;
    }
    try {
      await iniciarBanco();
      setBancoPronto(true);
    } catch {
      setErroBanco(true);
    }
  }, []);

  useEffect(() => {
    const temporizador = setTimeout(() => void prepararBanco(), 0);
    return () => clearTimeout(temporizador);
  }, [prepararBanco]);

  useEffect(() => {
    const fontesProntas = fontesCarregadas || Boolean(erroFontes);
    if (fontesProntas && (bancoPronto || erroBanco))
      void SplashScreen.hideAsync();
  }, [bancoPronto, erroBanco, erroFontes, fontesCarregadas]);

  if (!fontesCarregadas && !erroFontes) return null;
  if (!bancoPronto) {
    if (!erroBanco) return null;
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: Cores.offWhite,
        }}
      >
        <EstadoErro
          mensagem="Não foi possível iniciar o banco de dados local."
          onTentarNovamente={() => void prepararBanco()}
        />
      </View>
    );
  }

  // Ordem dos providers: o ClubeFolhaProvider usa useUsuario(), então fica DENTRO do UsuarioProvider.
  return (
    <LimiteDeErro>
      <UsuarioProvider>
        <ClubeFolhaProvider>
          <CarrinhoProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                contentStyle: { backgroundColor: Cores.offWhite },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="explorar"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="busca"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="categoria/[categoria]"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="produto/[id]"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="favoritos"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="clube-folha"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="vender"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="sobre"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="ajuda"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="trocas-e-devolucoes"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="checkout"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="pedido-confirmado"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
              <Stack.Screen
                name="meus-pedidos"
                options={{ headerShown: false, animation: "fade_from_bottom" }}
              />
            </Stack>
          </CarrinhoProvider>
        </ClubeFolhaProvider>
      </UsuarioProvider>
    </LimiteDeErro>
  );
}
