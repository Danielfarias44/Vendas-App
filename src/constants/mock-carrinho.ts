// Dados de teste para o carrinho. REMOVER quando o repository/banco estiver pronto.
// Imagens vêm de picsum.photos (precisa de internet).
import type { ItemCarrinho } from "@/types/carrinho";
import type { Produto } from "@/types/produto";

export const PRODUTOS_MOCK: Produto[] = [
  {
    id: 1,
    titulo: "Blazer de linho areia",
    descricao:
      "Blazer com modelagem reta e forro leve. Usado poucas vezes, sem manchas.",
    preco: 149,
    categoria: "alfaiataria",
    thumbnail: "https://picsum.photos/seed/blazer/300/400",
    imagens: ["https://picsum.photos/seed/blazer/800/1000"],
    avaliacao: 4.8,
  },
  {
    id: 2,
    titulo: "Vestido midi floral vintage",
    descricao: "Vestido midi em viscose, estampa floral, ótimo estado.",
    preco: 189.9,
    categoria: "vestidos",
    thumbnail: "https://picsum.photos/seed/vestido/300/400",
    imagens: ["https://picsum.photos/seed/vestido/800/1000"],
    avaliacao: 4.5,
  },
  {
    id: 3,
    titulo: "Bolsa de couro caramelo",
    descricao:
      "Bolsa de couro legítimo com alça ajustável. Pequenas marcas de uso.",
    preco: 1299.5,
    categoria: "bolsas",
    thumbnail: "https://picsum.photos/seed/bolsa/300/400",
    imagens: ["https://picsum.photos/seed/bolsa/800/1000"],
  },
  {
    id: 4,
    titulo: "Camisa de seda off-white",
    descricao: "Camisa de seda com botões de madrepérola.",
    preco: 95,
    categoria: "camisetas",
    thumbnail: "https://picsum.photos/seed/camisa/300/400",
    imagens: ["https://picsum.photos/seed/camisa/800/1000"],
    avaliacao: 4.2,
  },
];

/** Itens que já "estão" no carrinho ao abrir o app (use [] para testar o estado vazio). */
export const ITENS_CARRINHO_MOCK: ItemCarrinho[] = [
  { produto: PRODUTOS_MOCK[0], quantidade: 1 },
  { produto: PRODUTOS_MOCK[1], quantidade: 2 },
  { produto: PRODUTOS_MOCK[2], quantidade: 1 },
];
