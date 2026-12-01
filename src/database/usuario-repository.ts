import { obterBanco } from '@/database/db';
import type { Usuario } from '@/types/usuario';

const USUARIO_INICIAL: Usuario = { id: 'local', nome: '', email: '' };

export async function carregarUsuario(): Promise<Usuario> {
  const banco = obterBanco();
  const linha = await banco.getFirstAsync<{ dados: string }>('SELECT dados FROM preferencias_usuario WHERE id = 1');
  return linha ? JSON.parse(linha.dados) as Usuario : USUARIO_INICIAL;
}

export async function salvarUsuario(usuario: Usuario): Promise<void> {
  const banco = obterBanco();
  await banco.runAsync('INSERT OR REPLACE INTO preferencias_usuario (id, dados) VALUES (1, ?)', JSON.stringify(usuario));
}
