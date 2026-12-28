# Modrinth Modpacks 🧱

Galeria de modpacks e shaders de Minecraft construída com **Angular 22** e dados reais da API pública do [Modrinth](https://modrinth.com/). Alterne entre **Modpacks** e **Shaders**, busque por nome, ordene por relevância, downloads, seguidores ou atualização, veja a ficha com versões suportadas, categorias e licença, e monte sua lista de favoritos.

![Preview](docs/screenshot.png)

## Funcionalidades

- 📦 Alternância entre **Modpacks** e **Shaders**
- 🔎 Busca textual com debounce e sugestões rápidas
- ↕️ Ordenação por relevância, downloads, seguidores, atualizados recentemente e mais recentes
- 🖼️ Cards com imagem de destaque, autor, descrição, categorias traduzidas, versões recentes do Minecraft, downloads, seguidores, data de atualização e licença
- 📇 Ficha detalhada com descrição, versões suportadas do Minecraft (com "mostrar todas"), galeria de imagens, licença, loaders, compatibilidade com cliente/servidor, categorias e links (Modrinth, código-fonte, wiki, Discord)
- 📄 Paginação de 24 itens por página
- ★ Favoritos salvos no `localStorage`, com página própria para filtrar por nome e tipo e remover
- ⏳ Estados de carregamento, erro com "Tentar novamente" e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://api.modrinth.com/v2/search?facets=[["project_type:modpack"]]&limit=24` — modpacks
- `GET https://api.modrinth.com/v2/search?facets=[["project_type:shader"]]&limit=24` — shaders
- Parâmetros `query`, `index` (`relevance`, `downloads`, `follows`, `updated`, `newest`) e `offset`
- `GET https://api.modrinth.com/v2/project/{id ou slug}` — ficha do projeto

Nenhuma chave de API é necessária.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rotas com lazy loading e input binding)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos das respostas do Modrinth, cards, ficha e favoritos
├── pages/
│   ├── gallery-page/        # Galeria com alternância Modpacks/Shaders, busca, ordenação e paginação
│   ├── project-page/        # Ficha detalhada do projeto
│   └── favorites-page/      # Lista de favoritos
├── services/                # ModrinthService (API) e FavoritesService (localStorage)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Mapeamento, categorias, licenças, Markdown e formatação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
