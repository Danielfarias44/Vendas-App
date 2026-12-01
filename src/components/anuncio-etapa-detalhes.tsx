// Etapa 01 do anúncio: fotos, história da peça (título, categoria, descrição) e preço.
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AnuncioFotos } from "@/components/anuncio-fotos";
import { Botao, GrupoBotoes } from "@/components/botao";
import { Campo, MensagemErro } from "@/components/campo-formulario";
import { COR, SERIF } from "@/constants/reveste";
import { CATEGORIAS, MAX_FOTOS } from "@/constants/vender";
import type { AnuncioForm } from "@/hooks/use-anuncio-form";

export function AnuncioEtapaDetalhes({ form }: { form: AnuncioForm }) {
  const { dados, erros, atualizar } = form;
  return (
    <>
      {/* 01 Fotos */}
      <Text style={estilos.secao}>01. Mostre o que faz sua peça especial.</Text>
      <Text style={estilos.ajuda}>
        Adicione até {MAX_FOTOS} fotos. Inclua frente, costas, etiqueta e
        detalhes de uso.
      </Text>
      <AnuncioFotos form={form} />
      <MensagemErro texto={erros.fotos} />

      {/* 02 História */}
      <Text style={[estilos.secao, estilos.secaoEspaco]}>
        02. Conte a história da peça.
      </Text>

      <Campo rotulo="Título do anúncio" erro={erros.titulo}>
        <TextInput
          value={dados.titulo}
          onChangeText={(t) => atualizar("titulo", t)}
          placeholder="Ex.: Blazer de linho areia"
          placeholderTextColor={COR.mudo}
          maxLength={80}
          style={estilos.input}
        />
      </Campo>

      <Campo rotulo="Categoria" erro={erros.categoria}>
        <View style={estilos.chips}>
          {CATEGORIAS.map((c) => {
            const ativo = dados.categoria === c.nome;
            return (
              <Pressable
                key={c.slug}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                onPress={() => atualizar("categoria", c.nome)}
                style={[estilos.chip, ativo && estilos.chipAtivo]}
              >
                <Text
                  style={[estilos.chipTexto, ativo && estilos.chipTextoAtivo]}
                >
                  {c.nome}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Campo>

      <Campo rotulo="Descrição" erro={erros.descricao}>
        <TextInput
          value={dados.descricao}
          onChangeText={(t) => atualizar("descricao", t)}
          placeholder="Modelagem, material, estado de uso, medidas..."
          placeholderTextColor={COR.mudo}
          multiline
          textAlignVertical="top"
          style={[estilos.input, estilos.inputGrande]}
        />
      </Campo>

      {/* 03 Preço */}
      <Text style={[estilos.secao, estilos.secaoEspaco]}>
        03. Um preço para fazer circular.
      </Text>

      <Campo rotulo="Preço de venda" erro={erros.preco}>
        <TextInput
          value={dados.precoTexto}
          onChangeText={(t) => atualizar("precoTexto", t)}
          placeholder="R$ 0,00"
          placeholderTextColor={COR.mudo}
          keyboardType="decimal-pad"
          style={estilos.input}
        />
      </Campo>

      <GrupoBotoes>
        <Botao rotulo="Revisar anúncio ↗" onPress={form.revisar} />
        <Botao
          rotulo={form.carregandoRascunho ? "Carregando rascunho…" : "Salvar rascunho"}
          onPress={form.salvarRascunho}
          secundario
          desabilitado={form.carregandoRascunho}
        />
      </GrupoBotoes>
    </>
  );
}

const estilos = StyleSheet.create({
  secao: { fontFamily: SERIF, fontSize: 22, lineHeight: 28, color: COR.texto },
  secaoEspaco: { marginTop: 28 },
  ajuda: { fontSize: 12, color: COR.mudo, lineHeight: 18, marginTop: 4 },

  input: {
    borderWidth: 1,
    borderColor: COR.linha,
    backgroundColor: COR.branco,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: COR.texto,
  },
  inputGrande: { height: 130, paddingTop: 12 },

  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: COR.linha,
    backgroundColor: COR.branco,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipAtivo: { backgroundColor: COR.verde, borderColor: COR.verde },
  chipTexto: { fontSize: 13, color: COR.texto },
  chipTextoAtivo: { color: COR.fundo },
});
