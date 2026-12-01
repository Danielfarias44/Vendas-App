import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { listarPedidos } from '@/database/pedidos-repository';
import { marcarAvaliacaoSeHouverPedido } from '@/database/clube-folha-repository';
import type { Pedido } from '@/types/pedido';

export default function MeusPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]); const [carregando, setCarregando] = useState(true); const [erro, setErro] = useState<string | null>(null); const [avaliou, setAvaliou] = useState(false);
  const carregar = useCallback(() => { let ativo = true; setCarregando(true); listarPedidos().then((p) => { if (ativo) { setPedidos(p); setErro(null); } }).catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar os pedidos.'); }).finally(() => { if (ativo) setCarregando(false); }); return () => { ativo = false; }; }, []);
  useFocusEffect(carregar);
  if (carregando) return <EstadoCarregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={carregar} />;
  async function avaliar(nota: number) { try { await marcarAvaliacaoSeHouverPedido(); setAvaliou(true); Alert.alert('Avaliação registrada', `Obrigado pela avaliação de ${nota} estrelas.`); carregar(); } catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível salvar a avaliação.'); } }
  const avaliacaoDisponivel = !avaliou && pedidos.some((p) => p.status === 'concluido' || p.status === 'pago');
  function pedirAvaliacao() { Alert.alert('Avalie o protótipo', 'Como foi sua experiência com a Reveste?', [{ text: 'Cancelar', style: 'cancel' }, ...[1, 2, 3, 4, 5].map((nota) => ({ text: `${nota} ★`, onPress: () => void avaliar(nota) }))]); }
  return <View style={styles.tela}><Text style={styles.titulo}>Seus pedidos</Text><FlatList data={pedidos} keyExtractor={(p) => p.id} contentContainerStyle={styles.lista} ListEmptyComponent={<Text style={styles.vazio}>Você ainda não fez pedidos.</Text>} renderItem={({ item }) => <View style={styles.cartao}><Text style={styles.id}>Pedido {item.id}</Text><Text style={styles.data}>{new Date(item.criadoEm).toLocaleDateString('pt-BR')} · {item.status === 'concluido' || item.status === 'pago' ? 'Registrado no app' : item.status}</Text>{item.itens.map(({ produto, quantidade }) => <Text key={produto.id} style={styles.item}>{quantidade}× {produto.titulo}</Text>)}<Text style={styles.total}>Total R$ {item.total.toFixed(2).replace('.', ',')} · demonstração local</Text>{avaliacaoDisponivel ? <Text onPress={pedirAvaliacao} style={styles.avaliar}>Avaliar o protótipo · ganhar folhas</Text> : null}</View>} /></View>;
}
const styles = StyleSheet.create({ tela: { flex: 1, backgroundColor: Cores.offWhite, paddingTop: 36 }, titulo: { padding: 20, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 32 }, lista: { padding: 20, gap: 14 }, vazio: { color: Cores.textoSecundario }, cartao: { padding: 18, backgroundColor: Cores.areia, gap: 6 }, id: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 17 }, data: { color: Cores.textoSecundario }, item: { color: Cores.carvao }, total: { marginTop: 6, color: Cores.floresta, fontFamily: Fontes.textoSemibold }, avaliar: { marginTop: 8, color: Cores.floresta, textDecorationLine: 'underline' } });
