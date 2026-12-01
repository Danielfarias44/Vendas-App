// Publicação do anúncio na API de produtos (integração externa, no padrão de services/pagamento.ts).
import type { NovoProduto } from "@/types/anuncio";

export async function publicarProduto(produto: NovoProduto): Promise<void> {
  // TODO: POST na API de produtos (api/) e upload das imagens.
  console.log("publicarProduto (simulado):", produto.titulo);
  await new Promise((r) => setTimeout(r, 600));
}
