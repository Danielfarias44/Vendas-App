import { Pressable, Text, TextInput, View } from "react-native";

import { FOLHAS_POR_COMPRA } from "@/constants/clube-folha";
import type { Resgate } from "@/types/clube-folha";

import { brl, Extra } from "./formatacao";
import { estilos } from "./estilos";

type ResumoCarrinhoProps = {
  subtotal: number;
  frete: number | null;
  desconto: number;
  totalFinal: number;
  cupomAplicado: Resgate | null;
  abaixoDoMinimo: boolean;
  codigoCupom: string;
  erroCupom: string | null;
  cuponsDisponiveis: Resgate[];
  saldo: number;
  larga: boolean;
  podeContinuar: boolean;
  consultandoCep: boolean;
  onCodigoCupomChange: (codigo: string) => void;
  onAplicarCupom: (codigo?: string) => void;
  onRetirarCupom: () => void;
  onAbrirClubeFolha: () => void;
  onContinuarPagamento: () => void;
};

function LinhaValor({
  rotulo,
  valor,
  forte,
}: {
  rotulo: string;
  valor: string;
  forte?: boolean;
}) {
  return (
    <View style={estilos.linhaValor}>
      <Text style={[estilos.linhaRotulo, forte && estilos.linhaForte]}>
        {rotulo}
      </Text>
      <Text style={[estilos.linhaNumero, forte && estilos.linhaForte]}>
        {valor}
      </Text>
    </View>
  );
}

export function ResumoCarrinho({
  subtotal,
  frete,
  desconto,
  totalFinal,
  cupomAplicado,
  abaixoDoMinimo,
  codigoCupom,
  erroCupom,
  cuponsDisponiveis,
  saldo,
  larga,
  podeContinuar,
  consultandoCep,
  onCodigoCupomChange,
  onAplicarCupom,
  onRetirarCupom,
  onAbrirClubeFolha,
  onContinuarPagamento,
}: ResumoCarrinhoProps) {
  return (
    <View style={[estilos.resumo, larga && estilos.resumoLargo]}>
      <Text accessibilityRole="header" style={estilos.resumoTitulo}>
        Resumo do pedido
      </Text>

      <LinhaValor rotulo="Subtotal" valor={brl(subtotal)} />
      <LinhaValor
        rotulo="Frete"
        valor={frete === null ? "A calcular" : brl(frete)}
      />
      <LinhaValor
        rotulo={
          cupomAplicado
            ? `Descontos (${cupomAplicado.codigo})`
            : "Descontos"
        }
        valor={desconto > 0 ? `− ${brl(desconto)}` : "—"}
      />
      <View style={estilos.divisor} />
      <LinhaValor rotulo="Total" valor={brl(totalFinal)} forte />

      {cupomAplicado ? (
        <>
          <View style={estilos.cupomAtivo}>
            <Text style={estilos.cupomAtivoTexto}>
              Cupom {cupomAplicado.codigo} aplicado
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onRetirarCupom}
              hitSlop={8}
            >
              <Text style={estilos.cupomAplicar}>Remover</Text>
            </Pressable>
          </View>
          {abaixoDoMinimo ? (
            <Text style={estilos.erro}>
              Este cupom vale em compras a partir de R$ {cupomAplicado.minimo}.
              O desconto volta quando a sacola atingir esse valor.
            </Text>
          ) : null}
        </>
      ) : (
        <>
          <View style={estilos.cupom}>
            <TextInput
              value={codigoCupom}
              onChangeText={onCodigoCupomChange}
              placeholder="Seu cupom"
              placeholderTextColor={Extra.mudo}
              autoCapitalize="characters"
              autoCorrect={false}
              style={estilos.cupomInput}
              onSubmitEditing={() => onAplicarCupom()}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => onAplicarCupom()}
              hitSlop={8}
            >
              <Text style={estilos.cupomAplicar}>Aplicar</Text>
            </Pressable>
          </View>
          {erroCupom ? <Text style={estilos.erro}>{erroCupom}</Text> : null}

          {cuponsDisponiveis.length > 0 ? (
            <View style={estilos.cuponsLista}>
              <Text style={estilos.nota}>Seus cupons do Clube Folha:</Text>
              {cuponsDisponiveis.map((cupom) => (
                <Pressable
                  key={cupom.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Aplicar cupom ${cupom.codigo}`}
                  onPress={() => onAplicarCupom(cupom.codigo)}
                  style={({ pressed }) => [
                    estilos.cupomOpcao,
                    pressed && estilos.pressionado,
                  ]}
                >
                  <Text style={estilos.cupomOpcaoTitulo}>
                    R$ {cupom.desconto} OFF • {cupom.codigo}
                  </Text>
                  <Text style={estilos.nota}>
                    Compras a partir de R$ {cupom.minimo} • válido até{" "}
                    {new Date(cupom.expiraEm).toLocaleDateString("pt-BR")}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}

      <Pressable accessibilityRole="link" onPress={onAbrirClubeFolha}>
        <Text style={estilos.link}>
          Você tem {saldo} {saldo === 1 ? "folha" : "folhas"}. Resgate um cupom
          no Clube Folha.
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !podeContinuar }}
        disabled={!podeContinuar}
        onPress={onContinuarPagamento}
        style={({ pressed }) => [
          estilos.primario,
          estilos.primarioCheio,
          !podeContinuar && estilos.desabilitado,
          pressed && estilos.pressionado,
        ]}
      >
        <Text style={estilos.textoPrimario}>Continuar para pagamento</Text>
      </Pressable>
      {!podeContinuar && !consultandoCep ? (
        <Text style={estilos.nota}>Informe um CEP válido para continuar.</Text>
      ) : null}

      <Text style={estilos.nota}>
        Você ganhará {FOLHAS_POR_COMPRA} folhas após a entrega.
      </Text>
      <Text style={estilos.nota}>
        Pagamento protegido. Seu dinheiro fica seguro até a compra ser
        concluída.
      </Text>
    </View>
  );
}
