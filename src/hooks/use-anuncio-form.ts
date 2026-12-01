// Estado e ações do formulário de anúncio (tela Vender). A tela e os componentes só exibem.
import * as ImagePicker from "expo-image-picker"; // npx expo install expo-image-picker
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert } from "react-native";

import { MAX_FOTOS, MAX_MB } from "@/constants/vender";
import {
    anuncioValido,
    filtrarFotos,
    lerPreco,
    montarProduto,
    validarAnuncio,
} from "@/services/anuncio-service";
import { publicarProduto } from "@/services/publicacao-service";
import type { DadosAnuncio, ErrosAnuncio, Etapa } from "@/types/anuncio";

const DADOS_INICIAIS: DadosAnuncio = {
  fotos: [],
  titulo: "",
  categoria: "",
  descricao: "",
  precoTexto: "",
};

const SEM_ERROS: ErrosAnuncio = {
  fotos: null,
  titulo: null,
  categoria: null,
  descricao: null,
  preco: null,
};

export function useAnuncioForm() {
  const [etapa, setEtapa] = useState<Etapa>(1);
  const [dados, setDados] = useState<DadosAnuncio>(DADOS_INICIAIS);
  const [tentou, setTentou] = useState(false);
  const [publicando, setPublicando] = useState(false);

  const preco = lerPreco(dados.precoTexto);
  const errosReais = useMemo(() => validarAnuncio(dados), [dados]);
  // Só mostra os erros depois da primeira tentativa de avançar.
  const erros = tentou ? errosReais : SEM_ERROS;

  function atualizar<K extends keyof DadosAnuncio>(
    campo: K,
    valor: DadosAnuncio[K],
  ) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
  }

  async function escolherFotos() {
    const restante = MAX_FOTOS - dados.fotos.length;
    if (restante <= 0) return;
    // TODO: confirmar opções na doc do expo-image-picker do SDK 58.
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: restante,
      quality: 0.8,
    });
    if (r.canceled) return;
    const { uris, recusadas } = filtrarFotos(r.assets);
    if (recusadas > 0) {
      Alert.alert("Foto muito grande", `Cada foto deve ter até ${MAX_MB} MB.`);
    }
    setDados((atual) => ({
      ...atual,
      fotos: [...atual.fotos, ...uris].slice(0, MAX_FOTOS),
    }));
  }

  function removerFoto(uri: string) {
    setDados((atual) => ({
      ...atual,
      fotos: atual.fotos.filter((f) => f !== uri),
    }));
  }

  function revisar() {
    setTentou(true);
    if (anuncioValido(errosReais)) setEtapa(2);
  }

  function voltarParaEdicao() {
    setEtapa(1);
  }

  function salvarRascunho() {
    // TODO: trocar por `await salvarRascunho(dados)` de database/rascunhos-repository.ts.
    Alert.alert("Em breve", "Salvar rascunho ainda não está disponível.");
  }

  async function publicar() {
    try {
      setPublicando(true);
      await publicarProduto(montarProduto(dados));
      Alert.alert("Anúncio enviado", "Sua peça foi enviada para publicação.", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
    } catch {
      Alert.alert("Erro", "Não foi possível publicar agora. Tente novamente.");
    } finally {
      setPublicando(false);
    }
  }

  return {
    etapa,
    dados,
    preco,
    erros,
    publicando,
    atualizar,
    escolherFotos,
    removerFoto,
    revisar,
    voltarParaEdicao,
    salvarRascunho,
    publicar,
  };
}

export type AnuncioForm = ReturnType<typeof useAnuncioForm>;
