import { Image } from "expo-image";
import {
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import type { EnderecoCep } from "@/api";
import { FRETE_PADRAO, PRAZO_FRETE } from "@/constants/frete";
import type { ItemCarrinho } from "@/types/carrinho";
import type { Produto } from "@/types/produto";

import { brl, Extra, formatarCep, rotuloCategoria } from "./formatacao";
import { estilos } from "./estilos";

type ListaItensCarrinhoProps = {
  itens: ItemCarrinho[];
  onAlterarQuantidade: (produtoId: number, quantidade: number) => void;
  onFavoritar: (produto: Produto) => void;
  onRemover: (produtoId: number) => void;
};

export function ListaItensCarrinho({
  itens,
  onAlterarQuantidade,
  onFavoritar,
  onRemover,
}: ListaItensCarrinhoProps) {
  return itens.map(({ produto, quantidade }) => {
    const detalhes = [produto.marca, produto.tamanho, produto.estado]
      .filter(Boolean)
      .join(" • ");

    return (
      <View key={produto.id} style={estilos.item}>
        <Image
          source={{ uri: produto.thumbnail }}
          style={estilos.foto}
          contentFit="cover"
          transition={200}
        />
        <View style={estilos.itemInfo}>
          <Text style={estilos.categoria}>
            {rotuloCategoria(produto.categoria)}
          </Text>
          <Text style={estilos.nomeItem} numberOfLines={2}>
            {produto.titulo}
          </Text>
          {detalhes ? (
            <Text style={estilos.detalhes}>{detalhes}</Text>
          ) : null}
          <Text style={estilos.precoItem}>{brl(produto.preco)}</Text>

          <View style={estilos.quantidade}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Diminuir quantidade"
              hitSlop={8}
              onPress={() => onAlterarQuantidade(produto.id, quantidade - 1)}
              style={({ pressed }) => pressed && estilos.pressionado}
            >
              <Text style={estilos.qtdBotao}>−</Text>
            </Pressable>
            <Text style={estilos.qtdNumero}>{quantidade}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aumentar quantidade"
              hitSlop={8}
              disabled
              style={({ pressed }) => pressed && estilos.pressionado}
            >
              <Text style={estilos.qtdBotao}>+</Text>
            </Pressable>
          </View>

          <View style={estilos.acoesItem}>
            <Pressable
              accessibilityRole="button"
              onPress={() => onFavoritar(produto)}
              hitSlop={8}
            >
              <Text style={estilos.acao}>Mover para favoritos</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => onRemover(produto.id)}
              hitSlop={8}
            >
              <Text style={estilos.acao}>Remover</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  });
}

type EntregaCarrinhoProps = {
  consultandoCep: boolean;
  endereco: EnderecoCep | null;
  cepAtivo: string | null;
  erroCep: string | null;
  editandoCep: boolean;
  cepDigitado: string;
  erroCepEntrada: string | null;
  onCepDigitadoChange: (valor: string) => void;
  onConfirmarCep: () => void;
  onAlternarEdicao: () => void;
};

export function EntregaCarrinho({
  consultandoCep,
  endereco,
  cepAtivo,
  erroCep,
  editandoCep,
  cepDigitado,
  erroCepEntrada,
  onCepDigitadoChange,
  onConfirmarCep,
  onAlternarEdicao,
}: EntregaCarrinhoProps) {
  return (
    <View style={estilos.entrega}>
      {consultandoCep ? (
        <Text style={estilos.detalhes}>Consultando CEP…</Text>
      ) : endereco && cepAtivo ? (
        <>
          <Text style={estilos.entregaTitulo}>
            Entrega em {endereco.cidade}/{endereco.estado} —{" "}
            {formatarCep(cepAtivo)}
          </Text>
          <Text style={estilos.detalhes}>
            {endereco.rua}, {endereco.bairro}
          </Text>
          <Text style={estilos.detalhes}>
            Frete padrão: {brl(FRETE_PADRAO)} • {PRAZO_FRETE}
          </Text>
        </>
      ) : (
        <>
          <Text style={estilos.entregaTitulo}>
            Informe seu CEP para calcular a entrega
          </Text>
          {erroCep ? <Text style={estilos.erro}>{erroCep}</Text> : null}
        </>
      )}

      {editandoCep ? (
        <View style={estilos.cepLinha}>
          <TextInput
            value={cepDigitado}
            onChangeText={onCepDigitadoChange}
            placeholder="00000-000"
            placeholderTextColor={Extra.mudo}
            keyboardType="number-pad"
            maxLength={9}
            style={estilos.cepInput}
            onSubmitEditing={onConfirmarCep}
          />
          <Pressable
            accessibilityRole="button"
            onPress={onConfirmarCep}
            hitSlop={8}
          >
            <Text style={estilos.cupomAplicar}>Consultar</Text>
          </Pressable>
        </View>
      ) : null}
      {erroCepEntrada ? (
        <Text style={estilos.erro}>{erroCepEntrada}</Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={onAlternarEdicao}
        hitSlop={8}
      >
        <Text style={estilos.acao}>
          {editandoCep
            ? "Cancelar"
            : cepAtivo
              ? "Alterar CEP"
              : "Informar CEP"}
        </Text>
      </Pressable>
    </View>
  );
}
