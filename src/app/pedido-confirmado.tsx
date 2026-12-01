import { Link, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { buscarPedido } from '@/database/pedidos-repository';
import type { Pedido } from '@/types/pedido';

export default function PedidoConfirmado() {
  const { id } = useLocalSearchParams<{ id: string }>(); const [pedido, setPedido] = useState<Pedido | null>(null); const [carregando, setCarregando] = useState(true); const [erro, setErro] = useState<string | null>(null);
  const carregar = useCallback(() => { buscarPedido(id ?? '').then(setPedido).catch((e: unknown) => setErro(e instanceof Error ? e.message : 'Não foi possível consultar o pedido.')).finally(() => setCarregando(false)); }, [id]);
  useFocusEffect(useCallback(() => { let ativo = true; buscarPedido(id ?? '').then((p) => { if (ativo) setPedido(p); }).catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível consultar o pedido.'); }).finally(() => { if (ativo) setCarregando(false); }); return () => { ativo = false; }; }, [id]));
  if (carregando) return <EstadoCarregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={() => void carregar()} />;
  if (!pedido) return <View style={styles.tela}><Text style={styles.titulo}>Pedido não encontrado</Text><Link href="/meus-pedidos">Ver meus pedidos</Link></View>;
  return <View style={styles.tela}><Text style={styles.selo}>REVESTE · NOVO CICLO</Text><Text style={styles.titulo}>Pedido registrado</Text><Text style={styles.texto}>Esta é uma confirmação local de demonstração. Nenhuma cobrança foi realizada.</Text><Text style={styles.pedido}>Pedido {pedido.id}</Text><Text style={styles.texto}>{pedido.itens.length} {pedido.itens.length === 1 ? 'peça' : 'peças'} · R$ {pedido.total.toFixed(2).replace('.', ',')}</Text><Link href="/meus-pedidos" style={styles.link}>Ver meus pedidos</Link><Link href="/(tabs)" style={styles.link}>Continuar explorando</Link></View>;
}
const styles = StyleSheet.create({ tela: { flex: 1, justifyContent: 'center', padding: 28, backgroundColor: Cores.offWhite }, selo: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, letterSpacing: 1 }, titulo: { marginTop: 16, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 36 }, texto: { marginTop: 12, color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 16 }, pedido: { marginTop: 24, color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 18 }, link: { marginTop: 22, color: Cores.floresta, fontFamily: Fontes.textoSemibold, textDecorationLine: 'underline' } });
