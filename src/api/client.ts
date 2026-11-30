// Cliente HTTP base usado por todos os endpoints.
import { ApiError } from './erros';

export const BASE_URL = 'https://dummyjson.com';

const TIMEOUT_PADRAO_MS = 8000;
const MAX_TENTATIVAS = 2; // 1 tentativa inicial + 1 retry em falha de rede/5xx

function montarUrl(caminho: string): string {
  if (caminho.startsWith('http://') || caminho.startsWith('https://')) {
    return caminho;
  }
  const rotaNormalizada = caminho.startsWith('/') ? caminho : `/${caminho}`;
  return `${BASE_URL}${rotaNormalizada}`;
}

async function extrairMensagemErro(response: Response): Promise<string> {
  try {
    const corpo = await response.json();
    if (corpo && typeof corpo.message === 'string') {
      return corpo.message;
    }
  } catch {
    // Ignora caso o corpo não seja JSON válido
  }
  return `Erro HTTP ${response.status}`;
}

export async function get<T>(caminho: string, timeoutMs = TIMEOUT_PADRAO_MS): Promise<T> {
  const url = montarUrl(caminho);
  let ultimoErro: unknown;

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        const mensagemServidor = await extrairMensagemErro(response);
        throw new ApiError(mensagemServidor, response.status, 'HTTP');
      }

      return (await response.json()) as T;
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === 'AbortError') {
        ultimoErro = new ApiError('Tempo limite excedido.', undefined, 'TIMEOUT');
      } else if (erro instanceof ApiError) {
        ultimoErro = erro;
        // Não faz retry para erros do cliente (ex.: 400, 404)
        if (erro.status && erro.status >= 400 && erro.status < 500) {
          throw erro;
        }
      } else {
        ultimoErro = new ApiError('Falha de conexão com a rede.', undefined, 'REDE');
      }

      if (tentativa === MAX_TENTATIVAS) {
        throw ultimoErro;
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw ultimoErro;
}