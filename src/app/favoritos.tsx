import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EstadoErro } from '@/components/estado-erro';
import { EstadoCarregando } from '@/components/estado-carregando';
import { ProdutoCard } from '@/components/produto-card';
import { Cores, Fontes } from '@/constants/tema';
import { listarFavoritos } from '@/database/favoritos-repository';
import { useOrientacao } from '@/hooks/use-orientacao';
import type { Produto } from '@/types/produto';
import { useFocusEffect } from 'expo-router';

export default function Favoritos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const { colunas, larguraConteudo } = useOrientacao();
  const carregar = useCallback(() => {
    let ativo = true;
    setCarregando(true);
    listarFavoritos().then((lista) => { if (ativo) { setProdutos(lista); setErro(null); } }).catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar favoritos.'); }).finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);
  useFocusEffect(carregar);
  const largura = Math.floor((larguraConteudo - 40 - 16 * (colunas - 1)) / colunas);
  if (carregando) return <EstadoCarregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={carregar} />;
  return <SafeAreaView style={styles.tela} edges={['top']}><Text style={styles.titulo}>Peças guardadas</Text><FlatList data={produtos} key={colunas} numColumns={colunas} keyExtractor={(p) => String(p.id)} renderItem={({ item }) => <ProdutoCard produto={item} largura={largura} />} columnWrapperStyle={colunas > 1 ? styles.linha : undefined} contentContainerStyle={styles.lista} ListEmptyComponent={<Text style={styles.vazio}>Você ainda não guardou nenhuma peça.</Text>} /></SafeAreaView>;
}

const styles = StyleSheet.create({ tela: { flex: 1, backgroundColor: Cores.offWhite }, titulo: { padding: 20, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 32 }, lista: { paddingHorizontal: 20 }, linha: { gap: 16 }, vazio: { color: Cores.textoSecundario, padding: 12 } });
