// Endpoints de consulta de endereço via BrasilAPI CEP v2.
import { get } from './client';
import { ApiError } from './erros';

const BRASIL_API_CEP_URL = 'https://brasilapi.com.br/api/cep/v2';

interface BrasilApiCepDTO {
  cep: string;
  state: string;
  city: string;
  neighborhood: string | null;
  street: string | null;
  service: string;
}

export interface EnderecoCep {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  rua: string;
}

export async function consultarCep(cepDigitado: string): Promise<EnderecoCep> {
  const cepLimpo = cepDigitado.replace(/\D/g, '');

  if (cepLimpo.length !== 8) {
    throw new ApiError('CEP inválido. Informe os 8 dígitos numéricos.', 400, 'VALIDACAO');
  }

  try {
    const dados = await get<BrasilApiCepDTO>(`${BRASIL_API_CEP_URL}/${cepLimpo}`);

    return {
      cep: dados.cep,
      estado: dados.state,
      cidade: dados.city,
      bairro: dados.neighborhood || 'Centro / Não especificado',
      rua: dados.street || 'Logradouro único',
    };
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      throw new ApiError('CEP não encontrado.', 404, 'HTTP');
    }
    throw erro;
  }
}