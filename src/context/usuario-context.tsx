import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { carregarUsuario, salvarUsuario } from '@/database/usuario-repository';
import type { Usuario } from '@/types/usuario';

type UsuarioContextType = {
  usuario: Usuario | null;
  erro: string | null;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  atualizar: (dados: Partial<Usuario>) => Promise<void>;
};

const UsuarioContext = createContext<UsuarioContextType | null>(null);

export function UsuarioProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregado, setCarregado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    let ativo = true;
    carregarUsuario().then((u) => { if (ativo) setUsuario(u); }).catch((e: unknown) => { if (ativo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar o perfil.'); }).finally(() => { if (ativo) setCarregado(true); });
    return () => { ativo = false; };
  }, []);
  const atualizar = useCallback(async (dados: Partial<Usuario>) => {
    const atualizado = { ...(usuario ?? { id: 'local', nome: '', email: '' }), ...dados };
    try { await salvarUsuario(atualizado); setErro(null); setUsuario(atualizado); }
    catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível salvar o perfil.'); throw e; }
  }, [usuario]);
  const valor: UsuarioContextType = {
    usuario: carregado ? usuario : null,
    erro,
    entrar: async (email, _senha) => atualizar({ email }),
    sair: async () => { await atualizar({ nome: '', email: '', endereco: undefined }); },
    atualizar,
  };
  return <UsuarioContext.Provider value={valor}>{children}</UsuarioContext.Provider>;
}

export function useUsuario() {
  const ctx = useContext(UsuarioContext);
  if (!ctx) throw new Error('useUsuario deve ser usado dentro de UsuarioProvider');
  return ctx;
}
