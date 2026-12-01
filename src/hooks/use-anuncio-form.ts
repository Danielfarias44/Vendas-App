// Estado e ações do formulário de anúncio (tela Vender). A tela e os componentes só exibem.
import * as ImagePicker from "expo-image-picker"; // npx expo install expo-image-picker
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { comprimirImagem } from "@/utils/imagem";
import { carregarRascunho, salvarRascunho as salvarRascunhoNoBanco } from '@/database/rascunhos.repository';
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
  const [processandoFotos, setProcessandoFotos] = useState(false);
  const [carregandoRascunho, setCarregandoRascunho] = useState(true);
  const publicacaoEmCurso = useRef(false);

  useEffect(() => {
    let ativo = true;
    carregarRascunho().then((rascunho) => { if (ativo && rascunho) setDados((atual) => atual === DADOS_INICIAIS ? rascunho : atual); }).catch((erro) => { console.warn('Não foi possível carregar o rascunho:', erro); }).finally(() => { if (ativo) setCarregandoRascunho(false); });
    return () => { ativo = false; };
  }, []);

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
    try {
      const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissao.granted) {
        Alert.alert("Permissão necessária", "Permita o acesso às fotos para adicionar imagens ao anúncio.");
        return;
      }
      const r = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: restante,
        quality: 1,
      });
      if (r.canceled) return;
      const { uris, recusadas } = filtrarFotos(r.assets);
      if (recusadas > 0) Alert.alert("Foto muito grande", `Cada foto deve ter até ${MAX_MB} MB.`);
      if (uris.length === 0) return;

      setProcessandoFotos(true);
      const otimizadas: string[] = [];
      for (const uri of uris) otimizadas.push((await comprimirImagem(uri)).uri);
      setDados((atual) => ({ ...atual, fotos: [...atual.fotos, ...otimizadas].slice(0, MAX_FOTOS) }));
    } catch (erro) {
      Alert.alert("Não foi possível adicionar as fotos", erro instanceof Error ? erro.message : "Verifique o acesso às fotos e tente novamente.");
    } finally {
      setProcessandoFotos(false);
    }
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

  async function salvarRascunho() {
    try { await salvarRascunhoNoBanco(dados); Alert.alert('Rascunho salvo', 'Você pode continuar editando sua peça mais tarde.'); }
    catch (erro) { Alert.alert('Erro ao salvar', erro instanceof Error ? erro.message : 'Não foi possível salvar o rascunho.'); }
  }

  async function publicar() {
    if (publicacaoEmCurso.current || publicando || processandoFotos || carregandoRascunho) return;
    publicacaoEmCurso.current = true;
    try {
      setPublicando(true);
      await publicarProduto(montarProduto(dados));
      Alert.alert("Peça publicada", "Seu anúncio já está no catálogo de demonstração e pode ser comprado uma única vez.", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
    } catch (erro) {
      Alert.alert("Erro ao publicar", erro instanceof Error ? erro.message : "Não foi possível publicar agora. Tente novamente.");
    } finally {
      setPublicando(false);
      publicacaoEmCurso.current = false;
    }
  }

  return {
    etapa,
    dados,
    preco,
    erros,
    publicando,
    processandoFotos,
    carregandoRascunho,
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
