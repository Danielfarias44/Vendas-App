import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { EntradaAnimada } from '@/components/entrada-animada';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { CabecalhoHome } from '@/features/home/components/cabecalho-home';
import { CategoriasHome } from '@/features/home/components/categorias-home';
import { ClubeFolha } from '@/features/home/components/clube-folha';
import { FaixaProposito } from '@/features/home/components/faixa-proposito';
import { HeroEditorial } from '@/features/home/components/hero-editorial';
import { CuradoriaSemanal } from '@/features/home/components/curadoria-semanal';
import { ManifestoCircular } from '@/features/home/components/manifesto-circular';
import { RodapeHome } from '@/features/home/components/rodape-home';
import { useOrientacao } from '@/hooks/use-orientacao';
import { useProdutos } from '@/hooks/use-produtos';

export default function TelaInicial() {
  const { telaLarga, larguraConteudo } = useOrientacao();
  const [termo, setTermo] = useState('');
  const { produtos, carregando, carregandoMais, erro, temMais, carregarMais, atualizar, buscar } = useProdutos();
  const buscarNoCatalogo = useCallback((valor: string) => {
    const consulta = valor.trim();
    setTermo(consulta);
    void buscar(consulta);
  }, [buscar]);
  const atualizarCatalogo = useCallback(() => {
    if (termo) void buscar(termo);
    else void atualizar();
  }, [buscar, termo, atualizar]);

  return (
    <View style={estilos.tela}>
      <FlatList
        data={temMais && !termo ? [0] : []}
        renderItem={() => <Pressable style={estilos.carregarMaisBotao} disabled={carregandoMais} onPress={() => void carregarMais()}><Text style={estilos.carregarMaisTexto}>{carregandoMais ? 'Carregando…' : 'Ver mais peças'}</Text></Pressable>}
        keyExtractor={(item) => String(item)}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View>
            <FaixaProposito />
            <CabecalhoHome onBuscar={buscarNoCatalogo} />
            <EntradaAnimada><HeroEditorial telaLarga={telaLarga} larguraConteudo={larguraConteudo} imagem={produtos[0]?.imagens[0] ?? produtos[0]?.thumbnail} descricaoImagem={produtos[0] ? `Imagem de ${produtos[0].titulo}` : undefined} /></EntradaAnimada>
            {carregando && produtos.length === 0 ? <EstadoCarregando /> : null}
            {produtos.length === 0 && !carregando && !erro ? <Text style={estilos.vazio}>Nenhuma peça encontrada.</Text> : null}
            {erro && produtos.length === 0 ? <EstadoErro mensagem={erro} onTentarNovamente={() => (termo ? buscarNoCatalogo(termo) : void atualizar())} /> : null}
            <CuradoriaSemanal produtos={produtos.slice(0, 8)} largura={larguraConteudo} titulo={termo ? `Resultados para “${termo}”` : 'Achados para ficar.'} />
            <CategoriasHome />
            <ManifestoCircular telaLarga={telaLarga} />
            <ClubeFolha />
            <RodapeHome />
          </View>
        )}
        onEndReached={() => { if (temMais && !termo) void carregarMais(); }}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={carregando && produtos.length > 0} onRefresh={atualizarCatalogo} tintColor={Cores.floresta} colors={[Cores.floresta]} />}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  carregarMaisBotao: { alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 24, marginVertical: 16, borderWidth: 1, borderColor: Cores.floresta },
  carregarMaisTexto: { color: Cores.floresta, fontFamily: Fontes.textoSemibold },
  vazio: { paddingHorizontal: 20, paddingVertical: 24, color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 16 },
});
