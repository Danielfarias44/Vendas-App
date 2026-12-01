import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { Link } from 'expo-router';
import { EstadoCarregando } from '@/components/estado-carregando';
import { EstadoErro } from '@/components/estado-erro';
import { Cores, Fontes } from '@/constants/tema';
import { useUsuario } from '@/context/usuario-context';
import type { Usuario } from '@/types/usuario';

export default function TelaPerfil() {
  const { usuario, erro, atualizar, sair } = useUsuario();
  if (erro && !usuario) return <EstadoErro mensagem={erro} />;
  if (!usuario) return <EstadoCarregando />;
  return <FormularioPerfil key={usuario.id} usuario={usuario} atualizar={atualizar} sair={sair} />;
}

function FormularioPerfil({ usuario, atualizar, sair }: { usuario: Usuario; atualizar: (dados: Partial<Usuario>) => Promise<void>; sair: () => Promise<void> }) {
  const [nome, setNome] = useState(usuario.nome); const [email, setEmail] = useState(usuario.email); const [endereco, setEndereco] = useState(usuario.endereco ?? ''); const [salvando, setSalvando] = useState(false);
  async function salvar() { if (!nome.trim() || !email.trim() || !endereco.trim()) { Alert.alert('Dados incompletos', 'Informe nome, e-mail e endereço para completar seu perfil.'); return; } try { setSalvando(true); await atualizar({ nome: nome.trim(), email: email.trim(), endereco: endereco.trim() }); Alert.alert('Perfil salvo', 'Suas informações foram atualizadas neste dispositivo.'); } catch (e) { Alert.alert('Erro ao salvar', e instanceof Error ? e.message : 'Tente novamente.'); } finally { setSalvando(false); } }
  return <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}><Text style={styles.titulo}>Sua conta Reveste</Text><Text style={styles.ajuda}>Seus dados ficam salvos localmente neste dispositivo.</Text><Text style={styles.rotulo}>Nome</Text><TextInput value={nome} onChangeText={setNome} style={styles.input} placeholder="Seu nome" /><Text style={styles.rotulo}>E-mail</Text><TextInput value={email} onChangeText={setEmail} style={styles.input} placeholder="voce@email.com" keyboardType="email-address" autoCapitalize="none" /><Text style={styles.rotulo}>Endereço</Text><TextInput value={endereco} onChangeText={setEndereco} style={styles.input} placeholder="Cidade, estado" /><Pressable disabled={salvando} onPress={() => void salvar()} style={styles.botao}><Text style={styles.botaoTexto}>{salvando ? 'Salvando…' : 'Salvar perfil'}</Text></Pressable><Link href="/meus-pedidos" style={styles.link}>Meus pedidos ↗</Link><Link href="/favoritos" style={styles.link}>Peças guardadas ↗</Link><Link href="/clube-folha" style={styles.link}>Clube Folha ↗</Link><Link href="/sobre" style={styles.link}>Sobre a Reveste ↗</Link><Pressable onPress={() => void sair().then(() => { setNome(''); setEmail(''); setEndereco(''); }).catch((e: unknown) => Alert.alert('Erro ao limpar perfil', e instanceof Error ? e.message : 'Tente novamente.'))}><Text style={styles.sair}>Limpar perfil deste dispositivo</Text></Pressable></ScrollView>;
}
const styles = StyleSheet.create({ tela: { flex: 1, backgroundColor: Cores.offWhite }, conteudo: { padding: 24, gap: 12 }, titulo: { color: Cores.floresta, fontFamily: Fontes.titulo, fontSize: 32 }, ajuda: { color: Cores.textoSecundario, marginBottom: 12 }, rotulo: { color: Cores.floresta, fontFamily: Fontes.textoSemibold }, input: { minHeight: 48, borderWidth: 1, borderColor: Cores.borda, paddingHorizontal: 12, color: Cores.carvao }, botao: { minHeight: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: Cores.floresta, marginTop: 8 }, botaoTexto: { color: Cores.offWhite, fontFamily: Fontes.textoSemibold }, link: { color: Cores.floresta, fontFamily: Fontes.textoSemibold, paddingVertical: 8 }, sair: { color: Cores.erro, paddingVertical: 16 } });
