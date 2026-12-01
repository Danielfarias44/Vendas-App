import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Cores, Fontes } from '@/constants/tema';
import { CATEGORIAS } from '@/features/catalogo/categorias';

export function CategoriasHome() {
  const { width } = useWindowDimensions();
  const duasColunas = width >= 768;

  return (
    <View style={estilos.limite}>
      <View style={estilos.wrap}>
        <Text accessibilityRole="header" style={estilos.titulo}>Seu estilo, em novos ciclos.</Text>
        <View style={[estilos.lista, duasColunas && estilos.listaAmpla]}>
          {CATEGORIAS.slice(0, 4).map(({ nome, slug }) => (
            <Link key={slug} href={{ pathname: '/categoria/[categoria]', params: { categoria: slug } }} asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={nome} style={StyleSheet.flatten([estilos.card, duasColunas ? estilos.cardAmplo : undefined])}>
                <Text style={estilos.nome}>{nome}</Text>
                <Text style={estilos.descricao}>Descubra peças selecionadas  ↗</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  limite: { width: '100%', alignSelf: 'center', maxWidth: 1440, backgroundColor: Cores.offWhite },
  wrap: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 40 },
  titulo: { marginBottom: 20, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 30, lineHeight: 38 },
  lista: { gap: 10 },
  listaAmpla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { minHeight: 96, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 16, borderLeftWidth: 3, borderLeftColor: Cores.terracota, backgroundColor: Cores.areia },
  cardAmplo: { width: '48.5%', minHeight: 120 },
  nome: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 22, lineHeight: 28 },
  descricao: { marginTop: 7, color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 14, lineHeight: 20 },
});
