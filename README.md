# Reveste

Aplicativo mobile acadêmico de brechó online, desenvolvido com Expo e React Native. A Reveste apresenta peças usadas e vintage em uma experiência editorial voltada à descoberta e ao consumo sustentável. O app demonstra navegação de catálogo, anúncio de peças, sacola, checkout e gamificação local.

> Este é um protótipo acadêmico. Não há catálogo comercial, pagamento real, envio de pedidos ou integração com vendedores. Os produtos externos são dados demonstrativos e os anúncios criados no app ficam no dispositivo.

## Funcionalidades

- Home e Explorar com busca, categorias, paginação e carregamento incremental.
- Detalhes de produto e disponibilidade de peça única.
- Favoritos persistidos localmente.
- Fluxo de publicação de anúncio, com validação, fotos comprimidas e rascunho local.
- Sacola persistente, consulta de CEP e checkout simulado.
- Histórico de pedidos de demonstração.
- Clube Folha com marcos, pontos e cupons guardados localmente.
- Layout adaptável a diferentes dimensões e rotação de tela.

## Dados e serviços

- **SQLite (`expo-sqlite`)** armazena sacola, favoritos, pedidos, perfil, anúncios, rascunhos, cache de produtos e dados do Clube Folha.
- **DummyJSON** fornece o catálogo de produtos usado como conteúdo de demonstração. A API não representa o inventário real de um brechó; as categorias de moda são filtradas e os preços são ajustados para a experiência do protótipo.
- **BrasilAPI** é consultada para validar e obter informações do CEP.
- O catálogo carregado pode ser mantido em cache SQLite no dispositivo. Anúncios criados pela tela “Vender” são armazenados no SQLite local e não são enviados a um backend.
- A disponibilidade de cada peça é única. O checkout de demonstração registra o pedido localmente e atualiza o estoque no banco em uma transação; não cobra o usuário.

## Tecnologias

- Expo, React Native e TypeScript
- Expo Router
- SQLite com `expo-sqlite`
- `expo-image` para exibição e cache de imagens
- `expo-image-picker` e `expo-image-manipulator` para seleção e compressão de fotos

## Requisitos

- Node.js compatível com a versão atual do Expo usada pelo projeto
- npm
- Expo Go em um dispositivo para executar sem build nativa, ou Android Studio/Xcode para builds locais
- Conexão com a internet para carregar o catálogo e consultar CEP

## Como executar

```bash
npm install
npx expo start
```

Escaneie o QR code com o Expo Go ou use os atalhos exibidos pelo Expo CLI. Para executar no navegador:

```bash
npm run web
```

Para abrir diretamente no Android ou iOS com o ambiente nativo configurado:

```bash
npm run android
npx expo run:ios
```

## Verificações de código

```bash
npx tsc --noEmit
npx expo lint
```

## Estrutura do projeto

```text
src/
  app/          Rotas e layouts do Expo Router
  features/     Telas e componentes organizados por funcionalidade
  components/   Componentes compartilhados
  api/          Cliente HTTP, catálogo e consulta de CEP
  database/     Inicialização SQLite e repositórios
  context/      Estado compartilhado entre telas
  hooks/        Hooks reutilizáveis
  services/     Regras e fluxos de aplicação
  types/        Tipos compartilhados
  utils/        Utilitários, incluindo compressão de imagem
docs/
  arquitetura.md
  testes.md
  relatorio-performance.md
```

## Requisitos acadêmicos

| Requisito | Implementação no projeto |
| --- | --- |
| Banco de dados | SQLite local via `expo-sqlite`; detalhes em [docs/arquitetura.md](docs/arquitetura.md). |
| Tratamento de erros | Mensagens de erro para operações de API e persistência, estados de erro nas telas e limite global de erro. |
| Processamento assíncrono e carregamento incremental | Requisições assíncronas, cache local, paginação/lazy loading do catálogo e carregamento de imagens. |
| Organização de código | Separação por rotas, funcionalidades, componentes, hooks, serviços e repositórios. |
| Compressão de imagens | Fotos de anúncio são redimensionadas para até 1200 px e convertidas para JPEG antes do armazenamento local. |
| Rotação de tela | Layouts usam as dimensões atuais da janela para ajustar colunas e composição. |
| Análise de performance | O relatório e os resultados medidos devem ser registrados em [docs/relatorio-performance.md](docs/relatorio-performance.md). O arquivo atual ainda é um rascunho e precisa ser concluído com medições reais. |

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Roteiro de testes manuais](docs/testes.md)
- [Relatório de performance](docs/relatorio-performance.md)
