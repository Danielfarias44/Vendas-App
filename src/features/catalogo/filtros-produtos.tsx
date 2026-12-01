import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Cores, Fontes } from '@/constants/tema';
import { ESTADOS } from '@/features/catalogo/estados';
import { FAIXAS_DE_PRECO, type FaixaPreco, type Filtros } from '@/features/catalogo/filtros';

type FiltrosProdutosProps = {
  filtros: Filtros;
  onMudar: (filtros: Filtros) => void;
};

export function FiltrosProdutos({ filtros, onMudar }: FiltrosProdutosProps) {
  function alternarFaixa(faixa: FaixaPreco) {
    const jaSelecionada = filtros.faixaPreco?.id === faixa.id;
    onMudar({ ...filtros, faixaPreco: jaSelecionada ? null : faixa });
  }

  function alternarEstado(estado: string) {
    const jaSelecionado = filtros.estado === estado;
    onMudar({ ...filtros, estado: jaSelecionado ? null : estado });
  }

  return (
    <View style={estilos.grupo}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
        {FAIXAS_DE_PRECO.map((faixa) => (
          <ChipFiltro
            key={faixa.id}
            rotulo={faixa.nome}
            selecionado={filtros.faixaPreco?.id === faixa.id}
            onPress={() => alternarFaixa(faixa)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
        {ESTADOS.map((estado) => (
          <ChipFiltro
            key={estado}
            rotulo={estado}
            selecionado={filtros.estado === estado}
            onPress={() => alternarEstado(estado)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

type ChipFiltroProps = {
  rotulo: string;
  selecionado: boolean;
  onPress: () => void;
};

function ChipFiltro({ rotulo, selecionado, onPress }: ChipFiltroProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: selecionado }}
      style={[estilos.chip, selecionado && estilos.chipSelecionado]}
    >
      <Text style={[estilos.chipTexto, selecionado && estilos.chipTextoSelecionado]}>{rotulo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 8 },
  chips: { gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: Cores.floresta },
  chipSelecionado: { backgroundColor: Cores.floresta },
  chipTexto: { color: Cores.floresta, fontFamily: Fontes.textoMedio, fontSize: 14 },
  chipTextoSelecionado: { color: Cores.offWhite },
});
