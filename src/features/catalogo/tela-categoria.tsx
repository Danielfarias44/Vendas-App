import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { ProdutoCard } from '@/components/produto-card';
import { Cores, Fontes } from '@/constants/tema';
import { nomeDaCategoria } from '@/features/catalogo/categorias';
import { filtrarProdutos, SEM_FILTROS, temFiltroAtivo, type Filtros } from '@/features/catalogo/filtros';
import { FiltrosProdutos } from '@/features/catalogo/filtros-produtos';
import { useOrientacao } from '@/hooks/use-orientacao';
import { useProdutosDaCategoria } from '@/hooks/use-produtos-categoria';

export default function TelaCategoria() {
  const { categoria } = useLocalSearchParams<{ categoria: string }>();
  const { produtos, carregando, erro, tentarNovamente } = useProdutosDaCategoria(categoria);
  const { colunas, larguraConteudo } = useOrientacao();
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);

  const visiveis = filtrarProdutos(produtos, filtros);

  const larguraCartao = Math.floor((larguraConteudo - 40 - 16 * (colunas - 1)) / colunas);

  function renderizarVazio() {
    if (carregando) return <EstadoCarregando />;
    if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={tentarNovamente} />;
    if (temFiltroAtivo(filtros) && produtos.length > 0) {
      return <Text style={estilos.vazio}>Nenhuma peça com esses filtros.</Text>;
    }
    return <Text style={estilos.vazio}>Nenhuma peça nesta categoria.</Text>;
  }

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <View style={estilos.cabecalho}>
        <Pressable onPress={() => router.back()} style={estilos.voltar}>
          <Text style={estilos.voltarTexto}>← Voltar</Text>
        </Pressable>
        <Text style={estilos.titulo}>{nomeDaCategoria(categoria)}</Text>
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
  vazio: { paddingVertical: 28, color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 16 },
});