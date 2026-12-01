import { useLocalSearchParams, router } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarraBusca } from '@/components/barra-busca';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { ProdutoCard } from '@/components/produto-card';
import { Cores, Fontes } from '@/constants/tema';
import { useOrientacao } from '@/hooks/use-orientacao';
import { useProdutos } from '@/hooks/use-produtos';

export default function Busca() {
  const { q } = useLocalSearchParams<{ q: string }>();
  const termo = q?.trim();
  const { produtos, carregando, erro, buscar } = useProdutos();
  const { colunas, larguraConteudo } = useOrientacao();
  const largura = Math.floor((larguraConteudo - 40 - 16 * (colunas - 1)) / colunas);
  useEffect(() => { if (termo) void buscar(termo); }, [termo, buscar]);
  return <SafeAreaView style={styles.tela} edges={['top']}><FlatList data={produtos} key={colunas} numColumns={colunas} keyExtractor={(p) => String(p.id)} renderItem={({ item }) => <ProdutoCard produto={item} largura={largura} />} columnWrapperStyle={colunas > 1 ? styles.linha : undefined} contentContainerStyle={styles.lista} ListHeaderComponent={<><Pressable onPress={() => router.back()}><Text style={styles.voltar}>← Voltar</Text></Pressable><Text style={styles.titulo}>Buscar peças</Text><BarraBusca valorInicial={termo ?? ''} onBuscar={(valor) => void buscar(valor)} /></>} ListEmptyComponent={carregando ? <EstadoCarregando /> : erro ? <EstadoErro mensagem={erro} onTentarNovamente={() => void buscar(termo ?? '')} /> : <Text style={styles.vazio}>Nenhuma peça encontrada.</Text>} /></SafeAreaView>;
}

const styles = StyleSheet.create({ tela: { flex: 1, backgroundColor: Cores.offWhite }, header: { padding: 20, gap: 12 }, voltar: { color: Cores.floresta }, titulo: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 30 }, lista: { paddingHorizontal: 20 }, linha: { gap: 16 }, vazio: { padding: 20, color: Cores.textoSecundario } });
