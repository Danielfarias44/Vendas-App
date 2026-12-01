// Sacola: itens do banco, consulta de CEP para demonstrar frete e registro local do pedido.
// Usa tokens de tema compartilhados; estado do carrinho fica nos providers e repositórios.
// Cupom: vem dos cupons resgatados no Clube Folha (useClubeFolha); o desconto é abatido do total.
import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { consultarCep, mensagemDeErroApi } from "@/api";
import { BarraBusca } from "@/components/barra-busca";
import { EstadoCarregando } from "@/components/estado-carregando";
import { EstadoErro } from "@/components/estado-erro";
import { FRETE_PADRAO } from "@/constants/frete";
import { useCarrinho } from "@/context/carrinho-context";
import { alternarFavorito, ehFavorito } from "@/database/favoritos-repository";
import { useClubeFolha } from "@/context/clube-folha-context";
import { useUsuario } from "@/context/usuario-context";
import { alternarFavorito } from "@/database/favoritos-repository";
import type { Produto } from "@/types/produto";

import { estilos } from "./_carrinho/estilos";
import { extrairCep, type ResultadoCep } from "./_carrinho/formatacao";
import { EntregaCarrinho, ListaItensCarrinho } from "./_carrinho/itens-e-entrega";
import { ResumoCarrinho } from "./_carrinho/resumo";

export default function TelaCarrinho() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const larga = width >= 768;
  const pequena = width < 380;

  const {
    itens,
    total: subtotal,
    quantidadeTotal,
    carregando,
    erro: erroCarrinho,
    recarregar,
    remover,
    alterarQuantidade,
  } = useCarrinho();
  const { usuario } = useUsuario();
  const {
    saldo,
    cuponsDisponiveis,
    cupomAplicado,
    aplicarCupom: validarEAplicarCupom,
    removerCupom,
    descontoDoCupom,
  } = useClubeFolha();

  const [busca, setBusca] = useState("");
  const [codigoCupom, setCodigoCupom] = useState("");
  const [erroCupom, setErroCupom] = useState<string | null>(null);

  const cepDoUsuario = useMemo(
    () => extrairCep(usuario?.endereco),
    [usuario?.endereco],
  );
  const [cepEscolhido, setCepEscolhido] = useState<string | null>(null);
  const cepAtivo = cepEscolhido ?? cepDoUsuario;
  const [resultadoCep, setResultadoCep] = useState<ResultadoCep | null>(null);
  const [editandoCep, setEditandoCep] = useState(false);
  const [cepDigitado, setCepDigitado] = useState("");
  const [erroCepEntrada, setErroCepEntrada] = useState<string | null>(null);

  useEffect(() => {
    if (!cepAtivo) return;
    let cancelado = false;
    consultarCep(cepAtivo)
      .then((endereco) => {
        if (!cancelado)
          setResultadoCep({ cep: cepAtivo, endereco, erro: null });
      })
      .catch((e: unknown) => {
        if (!cancelado)
          setResultadoCep({
            cep: cepAtivo,
            endereco: null,
            erro: mensagemDeErroApi(e),
          });
      });
    return () => {
      cancelado = true;
    };
  }, [cepAtivo]);

  const resultadoAtual =
    resultadoCep && resultadoCep.cep === cepAtivo ? resultadoCep : null;
  const endereco = resultadoAtual?.endereco ?? null;
  const erroCep = resultadoAtual?.erro ?? null;
  const consultandoCep = cepAtivo !== null && resultadoAtual === null;

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo
      ? itens.filter((i) => i.produto.titulo.toLowerCase().includes(termo))
      : itens;
  }, [itens, busca]);

  const frete = endereco ? FRETE_PADRAO : null;
  const desconto = descontoDoCupom(subtotal);
  const totalFinal = subtotal + (frete ?? 0) - desconto;
  const podeContinuar = endereco !== null;
  const abaixoDoMinimo = cupomAplicado !== null && desconto === 0;

  function confirmarCep() {
    const digitos = cepDigitado.replace(/\D/g, "");
    if (digitos.length !== 8) {
      setErroCepEntrada("Informe os 8 dígitos do CEP.");
      return;
    }
    setErroCepEntrada(null);
    setCepEscolhido(digitos);
    setEditandoCep(false);
  }

  function aplicarCupom(codigo: string = codigoCupom) {
    const resultado = validarEAplicarCupom(codigo, subtotal);
    if (!resultado.ok) {
      setErroCupom(resultado.motivo);
      return;
    }
    setErroCupom(null);
    setCodigoCupom("");
  }

  function retirarCupom() {
    removerCupom();
    setErroCupom(null);
  }

  function moverParaFavoritos(produto: Produto) {
    void (async () => {
      try {
        if (!(await ehFavorito(produto.id))) await alternarFavorito(produto);
        remover(produto.id);
      } catch (e) {
        Alert.alert(
          "Não foi possível guardar",
          e instanceof Error ? e.message : "Tente novamente.",
        );
      }
    })();
  }

  function abrirClubeFolha() {
    router.push("/clube-folha");
  }

  if (carregando) {
    return (
      <View style={estilos.centro}>
        <EstadoCarregando />
      </View>
    );
  }

  if (erroCarrinho) {
    return (
      <View style={estilos.centro}>
        <EstadoErro mensagem={erroCarrinho} onTentarNovamente={recarregar} />
      </View>
    );
  }

  if (itens.length === 0) {
    return (
      <ScrollView
        style={estilos.tela}
        contentContainerStyle={estilos.conteudoCentral}
      >
        <View style={estilos.limiteTexto}>
          <Text style={estilos.etiqueta}>REVESTE / SUA SACOLA</Text>
          <Text
            accessibilityRole="header"
            style={[
              estilos.titulo,
              { fontSize: pequena ? 34 : 44, lineHeight: pequena ? 42 : 52 },
            ]}
          >
            Seu carrinho está vazio
          </Text>
          <Text style={estilos.descricao}>
            Peças com história esperam por você. Explore as novidades e salve as
            que gostar.
          </Text>
          <View style={estilos.acoes}>
            <Link href="/(tabs)" asChild>
              <Pressable
                accessibilityRole="link"
                style={({ pressed }) => [
                  estilos.primario,
                  pressed && estilos.pressionado,
                ]}
              >
                <Text style={estilos.textoPrimario}>Ver novidades</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <View style={estilos.limite}>
        <Text style={estilos.etiqueta}>REVESTE / SUA SACOLA</Text>
        <Text
          accessibilityRole="header"
          style={[
            estilos.titulo,
            { fontSize: pequena ? 32 : 40, lineHeight: pequena ? 40 : 48 },
          ]}
        >
          Sua próxima história começa aqui.
        </Text>

        <View style={[estilos.colunas, larga && estilos.colunasLarga]}>
          <View style={larga ? estilos.colunaEsq : undefined}>
            <Text style={estilos.rotulo}>
              Sua sacola ({quantidadeTotal}{" "}
              {quantidadeTotal === 1 ? "peça" : "peças"})
            </Text>

            <View style={estilos.busca}>
              <BarraBusca onBuscar={setBusca} />
            </View>

            {visiveis.length === 0 ? (
              <Text style={estilos.semResultado}>
                Nenhuma peça da sacola corresponde a “{busca.trim()}”.
              </Text>
            ) : (
              <ListaItensCarrinho
                itens={visiveis}
                onAlterarQuantidade={alterarQuantidade}
                onFavoritar={moverParaFavoritos}
                onRemover={remover}
              />
            )}

            <EntregaCarrinho
              consultandoCep={consultandoCep}
              endereco={endereco}
              cepAtivo={cepAtivo}
              erroCep={erroCep}
              editandoCep={editandoCep}
              cepDigitado={cepDigitado}
              erroCepEntrada={erroCepEntrada}
              onCepDigitadoChange={setCepDigitado}
              onConfirmarCep={confirmarCep}
              onAlternarEdicao={() => setEditandoCep((atual) => !atual)}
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

            {/* Cupom do Clube Folha */}
            {cupomAplicado ? (
              <>
                <View style={estilos.cupomAtivo}>
                  <Text style={estilos.cupomAtivoTexto}>
                    Cupom {cupomAplicado.codigo} aplicado
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={retirarCupom}
                    hitSlop={8}
                  >
                    <Text style={estilos.cupomAplicar}>Remover</Text>
                  </Pressable>
                </View>
                {abaixoDoMinimo ? (
                  <Text style={estilos.erro}>
                    Este cupom vale em compras a partir de R${" "}
                    {cupomAplicado.minimo}. O desconto volta quando a sacola
                    atingir esse valor.
                  </Text>
                ) : null}
              </>
            ) : (
              <>
                <View style={estilos.cupom}>
                  <TextInput
                    value={codigoCupom}
                    onChangeText={setCodigoCupom}
                    placeholder="Seu cupom"
                    placeholderTextColor={Extra.mudo}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={estilos.cupomInput}
                    onSubmitEditing={() => aplicarCupom()}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => aplicarCupom()}
                    hitSlop={8}
                  >
                    <Text style={estilos.cupomAplicar}>Aplicar</Text>
                  </Pressable>
                </View>
                {erroCupom ? (
                  <Text style={estilos.erro}>{erroCupom}</Text>
                ) : null}

                {cuponsDisponiveis.length > 0 ? (
                  <View style={estilos.cuponsLista}>
                    <Text style={estilos.nota}>
                      Seus cupons do Clube Folha:
                    </Text>
                    {cuponsDisponiveis.map((c) => (
                      <Pressable
                        key={c.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Aplicar cupom ${c.codigo}`}
                        onPress={() => aplicarCupom(c.codigo)}
                        style={({ pressed }) => [
                          estilos.cupomOpcao,
                          pressed && estilos.pressionado,
                        ]}
                      >
                        <Text style={estilos.cupomOpcaoTitulo}>
                          R$ {c.desconto} OFF • {c.codigo}
                        </Text>
                        <Text style={estilos.nota}>
                          Compras a partir de R$ {c.minimo} • válido até{" "}
                          {new Date(c.expiraEm).toLocaleDateString("pt-BR")}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </>
            )}

            <Pressable accessibilityRole="link" onPress={abrirClubeFolha}>
              <Text style={estilos.link}>
                Você tem {saldo} {saldo === 1 ? "folha" : "folhas"}. Resgate um
                cupom no Clube Folha.
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !podeContinuar }}
              disabled={!podeContinuar}
              onPress={() => router.push("/checkout")}
              style={({ pressed }) => [
                estilos.primario,
                estilos.primarioCheio,
                !podeContinuar && estilos.desabilitado,
                pressed && estilos.pressionado,
              ]}
            >
              <Text style={estilos.textoPrimario}>
              Continuar para revisar pedido
              </Text>
            </Pressable>
            {!podeContinuar && !consultandoCep ? (
              <Text style={estilos.nota}>
                Informe um CEP válido para continuar.
              </Text>
            ) : null}

            <Text style={estilos.nota}>
              Você ganhará {FOLHAS_POR_COMPRA} folhas ao registrar o pedido de demonstração.
            </Text>
          </View>

          <ResumoCarrinho
            subtotal={subtotal}
            frete={frete}
            desconto={desconto}
            totalFinal={totalFinal}
            cupomAplicado={cupomAplicado}
            abaixoDoMinimo={abaixoDoMinimo}
            codigoCupom={codigoCupom}
            erroCupom={erroCupom}
            cuponsDisponiveis={cuponsDisponiveis}
            saldo={saldo}
            larga={larga}
            podeContinuar={podeContinuar}
            consultandoCep={consultandoCep}
            onCodigoCupomChange={setCodigoCupom}
            onAplicarCupom={aplicarCupom}
            onRetirarCupom={retirarCupom}
            onAbrirClubeFolha={abrirClubeFolha}
            onContinuarPagamento={() => router.push("/checkout")}
          />
        </View>
      </View>
    </ScrollView>
  );
}
