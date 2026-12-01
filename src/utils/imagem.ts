import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export type ResultadoCompressao = {
  uri: string;
  largura: number;
  altura: number;
  tamanhoBytes?: number;
};

/** Redimensiona e converte a foto para JPEG antes de mantê-la no anúncio. */
export async function comprimirImagem(
  uri: string,
  larguraMax = 1200,
): Promise<ResultadoCompressao> {
  if (!uri) throw new Error('A imagem selecionada não tem um endereço válido.');

  try {
    const resultado = await manipulateAsync(
      uri,
      [{ resize: { width: larguraMax } }],
      { compress: 0.72, format: SaveFormat.JPEG },
    );
    return {
      uri: resultado.uri,
      largura: resultado.width,
      altura: resultado.height,
    };
  } catch {
    throw new Error('Não foi possível otimizar esta foto. Escolha outra ou tente novamente.');
  }
}
