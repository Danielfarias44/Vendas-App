import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { EntradaAnimada } from '@/components/entrada-animada';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { ProdutoCard } from '@/components/produto-card';
import { Cores, Fontes } from '@/constants/tema';
import { CabecalhoHome } from '@/features/home/components/cabecalho-home';
import { CategoriasHome } from '@/features/home/components/categorias-home';
import { ClubeFolha } from '@/features/home/components/clube-folha';
import { FaixaProposito } from '@/features/home/components/faixa-proposito';
import { HeroEditorial } from '@/features/home/components/hero-editorial';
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
        data={produtos}
        keyExtractor={(produto) => String(produto.id)}
        renderItem={({ item }) => <ProdutoCard produto={item} largura={Math.floor((larguraConteudo - 56) / 2)} />}
        numColumns={2}
        columnWrapperStyle={estilos.linhaProdutos}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View>
            <FaixaProposito />
            <CabecalhoHome onBuscar={buscarNoCatalogo} />
            <EntradaAnimada><HeroEditorial telaLarga={telaLarga} imagem={produtos[0]?.imagens[0] ?? produtos[0]?.thumbnail} descricaoImagem={produtos[0] ? `Imagem de ${produtos[0].titulo}` : undefined} /></EntradaAnimada>
            <Text style={estilos.tituloCuradoria}>{termo ? `Resultados para “${termo}”` : 'Achados para ficar.'}</Text>
            {carregando && produtos.length === 0 ? <EstadoCarregando /> : null}
            {produtos.length === 0 && !carregando && !erro ? <Text style={estilos.vazio}>Nenhuma peça encontrada.</Text> : null}
            {erro && produtos.length === 0 ? <EstadoErro mensagem={erro} onTentarNovamente={() => (termo ? buscarNoCatalogo(termo) : void atualizar())} /> : null}
            <CategoriasHome />
            <ManifestoCircular telaLarga={telaLarga} />
            <ClubeFolha />
            <RodapeHome />
          </View>
        )}
        onEndReached={() => { if (temMais && !termo) void carregarMais(); }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={carregandoMais ? <View accessibilityLiveRegion="polite" style={estilos.carregandoMais}><ActivityIndicator color={Cores.floresta} /><Text style={estilos.textoCarregando}>Carregando mais peças…</Text></View> : undefined}
        refreshControl={<RefreshControl refreshing={carregando && produtos.length > 0} onRefresh={atualizarCatalogo} tintColor={Cores.floresta} colors={[Cores.floresta]} />}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  carregandoMais: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  textoCarregando: { color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 14 },
  tituloCuradoria: { paddingHorizontal: 20, paddingVertical: 18, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 28 },
  linhaProdutos: { paddingHorizontal: 20, gap: 16 },
  vazio: { paddingHorizontal: 20, paddingVertical: 24, color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 16 },
});
