// Tratamento de erro da API.

export type TipoErroApi = 'TIMEOUT' | 'REDE' | 'HTTP' | 'VALIDACAO';

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public tipo: TipoErroApi = 'HTTP',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function mensagemDeErroApi(erro: unknown): string {
  // 1. Timeout disparado pelo AbortController
  if (
    (erro instanceof ApiError && erro.tipo === 'TIMEOUT') ||
    (erro instanceof DOMException && erro.name === 'AbortError')
  ) {
    return 'A requisição demorou muito para responder. Verifique sua conexão e tente novamente.';
  }

  // 2. Falha de rede / sem internet (fetch lança TypeError quando não há conexão ou DNS falha)
  if (
    (erro instanceof ApiError && erro.tipo === 'REDE') ||
    erro instanceof TypeError
  ) {
    return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
  }

  // 3. Erros conhecidos da aplicação ou status HTTP
  if (erro instanceof ApiError) {
    if (erro.tipo === 'VALIDACAO') {
      return erro.message;
    }

    switch (erro.status) {
      case 400:
        return erro.message || 'Dados inválidos enviados na requisição.';
      case 401:
      case 403:
        return 'Você não tem permissão para acessar este recurso.';
      case 404:
        return erro.message || 'O item solicitado não foi encontrado.';
      case 408:
        return 'O servidor demorou para responder. Tente novamente.';
      case 429:
        return 'Muitas requisições em sequência. Aguarde alguns segundos e tente novamente.';
      default:
        if (erro.status && erro.status >= 500) {
          return 'O servidor está temporariamente indisponível. Tente novamente mais tarde.';
        }
        return erro.message || 'Não foi possível concluir a operação.';
    }
  }

  return 'Ocorreu um erro inesperado. Tente novamente.';
}