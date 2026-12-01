import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useCallback, useEffect, useState } from 'react';

import { EstadoCarregando } from "@/components/estado-carregando";
import { EstadoErro } from "@/components/estado-erro";
import { ImagemProduto } from "@/components/imagem-produto";
import { Cores, Fontes } from "@/constants/tema";
import { useCarrinho } from "@/context/carrinho-context";
import { alternarFavorito, ehFavorito } from '@/database/favoritos-repository';
import { useOrientacao } from "@/hooks/use-orientacao";
import { useProduto } from "@/hooks/use-produto";

export default function DetalheProduto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { produto, carregando, erro, tentarNovamente } = useProduto(Number(id));
  const { telaLarga, largura } = useOrientacao();
  const { itens, adicionar, carregando: carregandoCarrinho } = useCarrinho();
  const [favorito, setFavorito] = useState(false);
  const atualizarFavorito = useCallback(() => { let ativo = true; if (Number.isFinite(Number(id))) ehFavorito(Number(id)).then((v) => { if (ativo) setFavorito(v); }).catch(() => {}); return () => { ativo = false; }; }, [id]);
  useEffect(() => atualizarFavorito(), [atualizarFavorito]);

  if (carregando) return <EstadoCarregando />;
  if (erro)
    return (
      <View style={estilos.naoEncontrado}>
        <EstadoErro
          mensagem={erro}
          onTentarNovamente={() => void tentarNovamente()}
        />
        <Link href="/(tabs)" style={estilos.voltar}>
          Voltar ao acervo
        </Link>
      </View>
    );
  if (!produto)
    return (
      <View style={estilos.naoEncontrado}>
        <Text accessibilityRole="header" style={estilos.titulo}>
          Peça não encontrada
        </Text>
        <Link href="/(tabs)" style={estilos.voltar}>
          Voltar ao acervo
        </Link>
      </View>
    );

  // Peça única: se já está na sacola, o botão leva ao carrinho em vez de adicionar de novo.
  const noCarrinho = itens.some((item) => item.produto.id === produto.id);

  const imagem = Math.max(
    0,
    Math.min(telaLarga ? (largura - 72) * 0.44 : largura - 40, 520),
  );
  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudoOuter}
    >
      <View style={[estilos.conteudo, telaLarga && estilos.conteudoAmplo]}>
        <ImagemProduto
          uri={produto.imagens[0] ?? produto.thumbnail}
          tamanho={imagem}
          altura={Math.round(imagem * 1.25)}
          accessibilityLabel={`Foto de ${produto.titulo}`}
        />
        <View style={[estilos.detalhes, telaLarga && estilos.detalhesAmplo]}>
          <Text style={estilos.categoria}>
            {produto.categoria} · GARIMPO REVER
          </Text>
          <Text accessibilityRole="header" style={estilos.titulo}>
            {produto.titulo}
          </Text>
          <Text style={estilos.preco}>
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(produto.preco)}
          </Text>
          <View style={estilos.divisor} />
          <Text style={estilos.selo}>PEÇA ÚNICA · SEGUNDA VIDA</Text>
          <Pressable accessibilityRole="button" onPress={async () => { try { setFavorito(await alternarFavorito(produto)); } catch (e) { Alert.alert('Erro nos favoritos', e instanceof Error ? e.message : 'Tente novamente.'); } }} style={estilos.favorito}><Text style={estilos.favoritoTexto}>{favorito ? '♥ Remover dos favoritos' : '♡ Guardar nos favoritos'}</Text></Pressable>
          <Text style={estilos.descricao}>{produto.descricao}</Text>
          {carregandoCarrinho ? <Text style={estilos.avisoBotao}>Verificando sua sacola…</Text> : noCarrinho ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver minha sacola"
                onPress={() => router.push("/(tabs)/carrinho")}
                style={({ pressed }) => [
                  estilos.botao,
                  estilos.botaoSecundario,
                  pressed && estilos.pressionado,
                ]}
              >
                <Text
                  style={[estilos.botaoTexto, estilos.botaoTextoSecundario]}
                >
                  Ver minha sacola
                </Text>
              </Pressable>
              <Text style={estilos.avisoBotao}>
                Peça única: ela já está na sua sacola.
              </Text>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adicionar à sacola"
              onPress={() => adicionar(produto)}
              style={({ pressed }) => [
                estilos.botao,
                pressed && estilos.pressionado,
              ]}
            >
              <Text style={estilos.botaoTexto}>Adicionar à sacola</Text>
            </Pressable>
          )}
          <Link href="/(tabs)" style={estilos.voltar}>
            ← Continuar explorando
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  conteudoOuter: { paddingHorizontal: 20, paddingVertical: 24 },
  conteudo: {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
    alignItems: "center",
  },
  conteudoAmplo: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 32,
  },
  detalhes: { width: "100%", maxWidth: 560, paddingTop: 24 },
  detalhesAmplo: { width: "46%", paddingTop: 8 },
  categoria: {
    color: Cores.textoSecundario,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0.8,
  },
  titulo: {
    marginTop: 12,
    color: Cores.floresta,
    fontFamily: Fontes.titulo,
    fontSize: 34,
    lineHeight: 42,
  },
  preco: {
    marginTop: 14,
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 22,
    lineHeight: 30,
  },
  divisor: { height: 1, marginVertical: 22, backgroundColor: Cores.borda },
  selo: {
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0.8,
  },
  favorito: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 8 },
  favoritoTexto: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 14 },
  descricao: {
    marginTop: 12,
    color: Cores.carvao,
    fontFamily: Fontes.texto,
    fontSize: 16,
    lineHeight: 25,
  },
  botao: {
    minHeight: 52,
    marginTop: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Cores.floresta,
  },
  botaoSecundario: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Cores.floresta,
  },
  botaoTexto: {
    color: Cores.offWhite,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
  },
  botaoTextoSecundario: { color: Cores.floresta },
  pressionado: { opacity: 0.72 },
  avisoBotao: {
    marginTop: 8,
    color: Cores.textoSecundario,
    fontFamily: Fontes.texto,
    fontSize: 13,
    lineHeight: 20,
  },
  voltar: {
    minHeight: 48,
    marginTop: 12,
    textAlignVertical: "center",
    color: Cores.floresta,
    fontFamily: Fontes.textoSemibold,
    fontSize: 15,
    textDecorationLine: "underline",
  },
  naoEncontrado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: Cores.offWhite,
  },
});
