import { useState } from 'react';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Cores, Fontes } from '@/constants/tema';

type Propriedades = { telaLarga: boolean; larguraConteudo: number; imagem?: string; descricaoImagem?: string };

export function HeroEditorial({ telaLarga, larguraConteudo, imagem, descricaoImagem }: Propriedades) {
  const { width } = useWindowDimensions();
  const [imagemComErro, setImagemComErro] = useState<string | null>(null);
  const imagemDisponivel = Boolean(imagem && imagemComErro !== imagem);

  const alturaHero = Math.min(460, Math.max(240, Math.round(larguraConteudo * (telaLarga ? 0.36 : 0.72))));
  return (
    <View style={[estilos.limite, telaLarga && estilos.linha]}>
      <View style={[estilos.copy, telaLarga && estilos.copyAmplo]}>
        <Text style={estilos.kicker}>CURADORIA COM PROPÓSITO  /  REVESTE</Text>
        <Text accessibilityRole="header" style={[estilos.titulo, telaLarga && (width >= 960 ? estilos.tituloAmplo : estilos.tituloIntermediario)]}>O novo é dar{ '\n' }outra chance.</Text>
        <Text style={estilos.descricao}>Peças únicas. Histórias que continuam. Encontre seu próximo favorito no que já existe.</Text>
        <Link href="/explorar" asChild>
          <Pressable accessibilityRole="link" style={estilos.botao}>
            <Text style={estilos.botaoTexto}>Explore a curadoria  ↗</Text>
          </Pressable>
        </Link>
        <Text style={estilos.assinatura}>SECOND HAND, FIRST CHOICE.</Text>
      </View>
      {imagemDisponivel && imagem ? (
        <Image source={{ uri: imagem }} contentFit="cover" transition={200} style={[estilos.imagem, { height: alturaHero }, telaLarga && estilos.imagemAmpla]} accessibilityLabel={descricaoImagem ?? 'Imagem em destaque do catálogo'} onError={() => setImagemComErro(imagem)} />
      ) : (
        <View accessible accessibilityRole="image" accessibilityLabel="Imagem de produto indisponível" style={[estilos.imagem, { height: alturaHero }, estilos.imagemVazia, telaLarga && estilos.imagemAmpla]}>
          <Text style={estilos.textoImagem}>{'Peças únicas.\nNovas histórias.'}</Text>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  limite: { width: '100%', alignSelf: 'center', maxWidth: 1440, backgroundColor: Cores.areia },
  linha: { flexDirection: 'row' },
  copy: { justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32, backgroundColor: Cores.areia },
  copyAmplo: { width: '50%', paddingHorizontal: 56 },
  kicker: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, fontSize: 12, letterSpacing: 1.2 },
  titulo: { marginTop: 22, color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 38, lineHeight: 46 },
  tituloIntermediario: { fontSize: 42, lineHeight: 50 },
  tituloAmplo: { fontSize: 56, lineHeight: 64 },
  descricao: { maxWidth: 500, marginTop: 18, color: Cores.carvao, fontFamily: Fontes.texto, fontSize: 16, lineHeight: 25 },
  botao: { minHeight: 50, alignSelf: 'flex-start', justifyContent: 'center', marginTop: 24, paddingHorizontal: 18, backgroundColor: Cores.floresta },
  botaoTexto: { color: Cores.offWhite, fontFamily: Fontes.textoSemibold, fontSize: 15 },
  assinatura: { marginTop: 24, color: Cores.textoSecundario, fontFamily: Fontes.textoMedio, fontSize: 12, letterSpacing: 0.8 },
  imagem: { width: '100%', backgroundColor: Cores.salvia },
  imagemAmpla: { width: '50%' },
  imagemVazia: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  textoImagem: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 28, lineHeight: 36, textAlign: 'center' },
});
