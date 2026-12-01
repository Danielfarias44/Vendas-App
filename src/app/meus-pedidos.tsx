import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { carregarMarcos, marcarAvaliacaoSeHouverPedido } from '@/database/clube-folha-repository';
import { listarPedidos } from '@/database/pedidos-repository';
import type { Pedido } from '@/types/pedido';

export default function MeusPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [avaliou, setAvaliou] = useState(false);
  const [modalAvaliacao, setModalAvaliacao] = useState(false);

  const carregar = useCallback(() => {
    let ativo = true;
    setCarregando(true);
    Promise.all([listarPedidos(), carregarMarcos()])
      .then(([lista, marcos]) => {
        if (ativo) {
          setPedidos(lista);
          setAvaliou(marcos.avaliou);
          setErro(null);
        }
      })
      .catch((e: unknown) => {
        if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar os pedidos.');
      })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  useFocusEffect(carregar);

  async function avaliar(nota: number) {
    try {
      await marcarAvaliacaoSeHouverPedido();
      setAvaliou(true);
      setModalAvaliacao(false);
      carregar();
    } catch (e) {
      setModalAvaliacao(false);
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar a avaliação.');
    }
  }

  if (carregando) return <EstadoCarregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentarNovamente={carregar} />;

  const avaliacaoDisponivel = !avaliou && pedidos.some((p) => p.status === 'concluido' || p.status === 'pago');

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Seus pedidos</Text>
      <FlatList
        data={pedidos}
        keyExtractor={(pedido) => pedido.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.vazio}>Você ainda não fez pedidos.</Text>}
        renderItem={({ item }) => (
          <View style={styles.cartao}>
            <Text style={styles.id}>Pedido {item.id}</Text>
            <Text style={styles.data}>{new Date(item.criadoEm).toLocaleDateString('pt-BR')} · {item.status === 'concluido' || item.status === 'pago' ? 'Registrado no app' : item.status}</Text>
            {item.itens.map(({ produto, quantidade }) => <Text key={produto.id} style={styles.item}>{quantidade}× {produto.titulo}</Text>)}
            <Text style={styles.total}>Total R$ {item.total.toFixed(2).replace('.', ',')} · demonstração local</Text>
            {avaliacaoDisponivel ? <Pressable accessibilityRole="button" onPress={() => setModalAvaliacao(true)}><Text style={styles.avaliar}>Avaliar o protótipo · ganhar folhas</Text></Pressable> : null}
          </View>
        )}
      />

      <Modal visible={modalAvaliacao} transparent animationType="fade" onRequestClose={() => setModalAvaliacao(false)}>
        <View style={styles.fundoModal}>
          <View style={styles.modal}>
            <Text accessibilityRole="header" style={styles.modalTitulo}>Avalie o protótipo</Text>
            <Text style={styles.data}>Como foi sua experiência com a Reveste?</Text>
            <View style={styles.estrelas}>
              {[1, 2, 3, 4, 5].map((nota) => (
                <Pressable key={nota} accessibilityRole="button" accessibilityLabel={`${nota} estrelas`} onPress={() => void avaliar(nota)} style={styles.botaoEstrela}>
                  <Text style={styles.estrela}>★</Text>
                  <Text style={styles.nota}>{nota}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable accessibilityRole="button" onPress={() => setModalAvaliacao(false)}><Text style={styles.cancelar}>Cancelar</Text></Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite, paddingTop: 36 },
  titulo: { padding: 20, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 32 },
  lista: { padding: 20, gap: 14 },
  vazio: { color: Cores.textoSecundario },
  cartao: { padding: 18, backgroundColor: Cores.areia, gap: 6 },
  id: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 17 },
  data: { color: Cores.textoSecundario },
  item: { color: Cores.carvao },
  total: { marginTop: 6, color: Cores.floresta, fontFamily: Fontes.textoSemibold },
  avaliar: { marginTop: 8, color: Cores.floresta, textDecorationLine: 'underline' },
  fundoModal: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0008' },
  modal: { alignItems: 'center', gap: 16, padding: 24, backgroundColor: Cores.offWhite },
  modalTitulo: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 24 },
  estrelas: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  botaoEstrela: { minWidth: 44, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  estrela: { color: Cores.floresta, fontSize: 28 },
  nota: { color: Cores.textoSecundario },
  cancelar: { padding: 12, color: Cores.floresta, fontFamily: Fontes.textoSemibold },
});
