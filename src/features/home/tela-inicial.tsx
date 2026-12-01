import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EntradaAnimada } from '@/components/entrada-animada';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { CabecalhoHome } from '@/features/home/components/cabecalho-home';
import { CategoriasHome } from '@/features/home/components/categorias-home';
import { ClubeFolha } from '@/features/home/components/clube-folha';
import { CuradoriaSemanal } from '@/features/home/components/curadoria-semanal';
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

  const verificarFimDaLista = useCallback((evento: { nativeEvent: { contentOffset: { y: number }; layoutMeasurement: { height: number }; contentSize: { height: number } } }) => {
    const { contentOffset, contentSize, layoutMeasurement } = evento.nativeEvent;
    const pertoDoFim = contentOffset.y + layoutMeasurement.height >= contentSize.height - 480;
    if (pertoDoFim && temMais && !termo) void carregarMais();
  }, [carregarMais, temMais, termo]);

  return (
    <View style={estilos.tela}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={verificarFimDaLista}
        scrollEventThrottle={250}
        refreshControl={<RefreshControl refreshing={carregando && produtos.length > 0} onRefresh={atualizarCatalogo} tintColor={Cores.floresta} colors={[Cores.floresta]} />}
      >
        <FaixaProposito />
        <CabecalhoHome onBuscar={buscarNoCatalogo} />
        <EntradaAnimada><HeroEditorial telaLarga={telaLarga} imagem={produtos[0]?.imagens[0] ?? produtos[0]?.thumbnail} descricaoImagem={produtos[0] ? `Imagem de ${produtos[0].titulo}` : undefined} /></EntradaAnimada>
        <EntradaAnimada atraso={70}>
          {carregando && (produtos.length === 0 || Boolean(termo)) ? (
            <EstadoCarregando />
          ) : erro && produtos.length === 0 ? null : (
            <CuradoriaSemanal
              produtos={produtos}
              largura={larguraConteudo}
              titulo={termo ? `Resultados para “${termo}”` : undefined}
            />
          )}
          {erro && <EstadoErro mensagem={erro} onTentarNovamente={() => (termo ? buscarNoCatalogo(termo) : void atualizar())} />}
          {carregandoMais && <View accessibilityLiveRegion="polite" style={estilos.carregandoMais}><ActivityIndicator color={Cores.floresta} /><Text style={estilos.textoCarregando}>Carregando mais peças…</Text></View>}
        </EntradaAnimada>
        <EntradaAnimada atraso={120}><CategoriasHome /></EntradaAnimada>
        <EntradaAnimada atraso={170}><ManifestoCircular telaLarga={telaLarga} /></EntradaAnimada>
        <EntradaAnimada atraso={220}><ClubeFolha /></EntradaAnimada>
        <EntradaAnimada atraso={270}><RodapeHome /></EntradaAnimada>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.offWhite },
  carregandoMais: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  textoCarregando: { color: Cores.textoSecundario, fontFamily: Fontes.texto, fontSize: 14 },
});
