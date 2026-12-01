import { iniciarBanco as iniciarBancoPrincipal, obterBanco } from '@/database/db';

export async function abrirBanco() {
  await iniciarBancoPrincipal();
  return obterBanco();
}

export const iniciarBanco = iniciarBancoPrincipal;
