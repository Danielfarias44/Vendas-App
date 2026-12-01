import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BarraBusca } from '@/components/barra-busca';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { ProdutoCard } from '@/components/produto-card';
import { Cores, Fontes } from '@/constants/tema';
import { CATEGORIAS } from '@/features/catalogo/categorias';
import { filtrarProdutos, SEM_FILTROS, temFiltroAtivo, type Filtros } from '@/features/catalogo/filtros';
import { FiltrosProdutos } from '@/features/catalogo/filtros-produtos';
import { useOrientacao } from '@/hooks/use-orientacao';
import { useProdutos } from '@/hooks/use-produtos';

export default function TelaExplorar() {
  const { produtos, carregando, carregandoMais, erro, temMais, carregarMais, atualizar, buscar } = useProdutos(false);
  const { colunas, larguraConteudo } = useOrientacao();
  const [termo, setTermo] = useState('');

  useFocusEffect(useCallback(() => {
    if (termo) void buscar(termo);
    else void atualizar();
  }, [atualizar, buscar, termo]));
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);

  const filtroAtivo = temFiltroAtivo(filtros);
  const visiveis = filtrarProdutos(produtos, filtros);

  useEffect(() => {
    if (filtroAtivo && visiveis.length < 6 && temMais && !carregando && !carregandoMais && !erro) {
      void carregarMais();
    }
  }, [filtroAtivo, visiveis.length, temMais, carregando, carregandoMais, erro, carregarMais]);

  const larguraCartao = Math.floor((larguraConteudo - 40 - 16 * (colunas - 1)) / colunas);

    const aoBuscar = useCallback((texto: string) => {
    const limpo = texto.trim();
    if (limpo === termo) return;
    setTermo(limpo);
    void buscar(limpo);
  }, [termo, buscar]);

    function renderizarVazio() {
    if (carregando) return <EstadoCarregando />;
    if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={() => void buscar(termo)} />;
    if (filtroAtivo && produtos.length > 0) {
      return <Text style={estilos.vazio}>Nenhuma peça com esses filtros.</Text>;
    }
    return <Text style={estilos.vazio}>Nenhuma peça encontrada.</Text>;
  }

    return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <View style={estilos.cabecalho}>
        <Pressable onPress={() => router.back()} style={estilos.voltar}>
          <Text style={estilos.voltarTexto}>← Voltar</Text>
        </Pressable>
        <Text style={estilos.titulo}>Explorar</Text>
        <BarraBusca onBuscar={aoBuscar} />
         <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
          {CATEGORIAS.map((categoria) => (
            <Link key={categoria.slug} href={{ pathname: '/categoria/[categoria]', params: {categoria: categoria.slug} }} asChild>
              <Pressable style={estilos.chip}>
                <Text style={estilos.chipTexto}>{categoria.nome}</Text>
              </Pressable>
            </Link>
          ))}
         </ScrollView>
        <FiltrosProdutos filtros={filtros} onMudar={setFiltros} />
      </View>

      <FlatList
        key={colunas}
        data={visiveis}
        numColumns={colunas}
        keyExtractor={(produto) => String(produto.id)}
        renderItem={({ item }) => <ProdutoCard produto={item} largura={larguraCartao} />}
        columnWrapperStyle={colunas > 1 ? estilos.linha : undefined}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={renderizarVazio()}
        onEndReached={() => { if (!termo && temMais) void carregarMais(); }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={carregandoMais ? <ActivityIndicator color={Cores.floresta} style={estilos.rodape} /> : undefined}
      />
    </SafeAreaView>
  );

}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  cabecalho: { gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  voltar: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  voltarTexto: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 15 },
  titulo: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 32, lineHeight: 40 },
  lista: { paddingHorizontal: 20, paddingBottom: 24 },
  linha: { gap: 16 },
  rodape: { paddingVertical: 20 },
  vazio: { paddingVertical: 28, color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 16 },
  chips: { gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: Cores.floresta },
  chipTexto: { color: Cores.floresta, fontFamily: Fontes.textoMedio, fontSize: 14 },
});
