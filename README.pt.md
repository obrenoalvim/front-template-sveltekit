[English](README.md) | Português

# front-template-sveltekit

<img src=".github/social-preview.png" alt="front-template-sveltekit: SvelteKit starter, ready to build on." width="860">

[![CI](https://github.com/obrenoalvim/front-template-sveltekit/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/front-template-sveltekit/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Template de front-end pronto para produção: SvelteKit 3 (Svelte 5), TypeScript, Tailwind CSS v4, kit de UI copy-in, i18n, dark mode, formulários e um exemplo de CRUD de referência, tudo integrado com o [back-template-spring](https://github.com/obrenoalvim/back-template-spring) via um API client server-side (BFF). Clone, aponte para um backend rodando e comece a construir sua primeira feature em vez da quinta integração de auth.

## Conteúdo

- [Stack](#stack)
- [Arquitetura: por que um BFF](#arquitetura-por-que-um-bff)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Começando (Docker)](#começando-docker-recomendado)
- [Começando (sem Docker)](#começando-sem-docker)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Auth](#auth)
- [i18n](#i18n)
- [Requisições e logging](#requisições-e-logging)
- [Exemplo de recurso CRUD](#exemplo-de-recurso-crud)
- [SEO](#seo)
- [Testes](#testes)
- [CI/CD](#cicd)
- [Docker](#docker-1)
- [Scripts](#scripts)
- [Usando como template](#usando-como-template)
- [Notas de design e pegadinhas](#notas-de-design-e-pegadinhas)

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) 2 / [Svelte](https://svelte.dev) 5: runes, `adapter-node`
- [TypeScript](https://www.typescriptlang.org): modo strict
- [Tailwind CSS](https://tailwindcss.com) v4
- Kit de UI copy-in (`src/lib/components/ui`): Button, Input, Card, Dialog, Table com sort/paginação. Componentes seus, editáveis, construídos com [bits-ui](https://bits-ui.com) + [tailwind-variants](https://www.tailwind-variants.org)
- [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs): i18n entre `en` (padrão, sem prefixo) e `pt` (`/pt/...`), roteamento por locale via URL, seletor de idioma no header
- [mode-watcher](https://github.com/svecosystem/mode-watcher): alternância claro/escuro no header
- [svelte-sonner](https://github.com/wobsoriano/svelte-sonner): notificações toast para feedback de auth/formulários
- [Zod](https://zod.dev) v4: valida variáveis de ambiente na inicialização; também sustenta todo schema de formulário (mensagens de erro traduzidas via Paraglide)
- [sveltekit-superforms](https://superforms.rocks): formulários validados por schema em login/registro/conta/notas
- [Pino](https://getpino.io): logging estruturado no servidor, legível em dev, JSON em prod
- `src/lib/server/api-client.ts`: o **único** ponto que fala com o back-template-spring; um único formato de `ApiError` em vez de try/catch espalhado
- `/api/notes`: rotas SvelteKit same-origin que fazem proxy para o `/api/notes` do Spring usando o cookie de sessão (ver [Arquitetura](#arquitetura-por-que-um-bff))
- [TanStack Query](https://tanstack.com/query): cache/loading/retry para data fetching client-side (exemplo de notas)
- `/health`: usado pelo healthcheck do Docker
- [Vitest](https://vitest.dev) + [vitest-browser-svelte](https://github.com/vitest-dev/vitest-browser-svelte): testes unitários/componente
- [Playwright](https://playwright.dev): cobertura E2E da troca de idioma e do fluxo de auth (validação e toast de erro sempre rodam; registro/login/CRUD de notas rodam quando há um backend real com usuário seedado, ver [Testes](#testes))
- ESLint + Prettier (com `prettier-plugin-tailwindcss`)
- Husky + lint-staged: lint/format no commit
- Docker + docker-compose: multi-stage, non-root
- GitHub Actions CI: lint/check/unit/build, build da imagem Docker, e um E2E completo contra um back-template-spring real
- SEO: meta/OG/Twitter tags dinâmicas por página + canonical, `sitemap.xml`/`robots.txt` gerados, helper de JSON-LD, imagem OG dinâmica ([satori](https://github.com/vercel/satori) + [resvg](https://github.com/RazrFalcon/resvg)), `static/llms.txt`

## Arquitetura: por que um BFF

O back-template-spring é uma API stateless com JWT bearer e **sem CORS configurado**, de propósito: não é feito para ser chamado direto do navegador. Este template nunca chama o Spring a partir de JS client-side. Em vez disso:

1. Código server-side (form actions, rotas `+server.ts`) chama o Spring via `src/lib/server/api-client.ts`.
2. No login/refresh, os tokens de acesso e refresh ficam em cookies **httpOnly** setados pelo próprio SvelteKit, nunca expostos ao JS do cliente, então um bug de XSS não consegue roubá-los.
3. `src/hooks.server.ts` decodifica o cookie do access token a cada requisição para popular `event.locals.user` (só uma dica para a UI: o Spring revalida a assinatura do JWT em toda chamada repassada, então isso não é uma barreira de segurança por si só).
4. Código client-side que precisa de dados do backend (ex: lista de notas) chama as rotas **próprias** `/api/notes` deste app, que repassam a requisição para o Spring servidor a servidor com o access token do cookie.

Resultado: sem necessidade de CORS, tokens nunca tocam o runtime JS do navegador, e o backend continua exatamente tão restrito quanto já é.

## Estrutura do projeto

```
src/
  routes/
    +layout.svelte, +layout.server.ts   # header, ModeWatcher/Toaster, QueryClientProvider, sessão → locals.user
    login/, register/, forgot-password/, reset-password/, verify-email/, logout/
    account/                             # protegida: trocar senha, excluir conta
    notes/                               # protegida: exemplo de CRUD de referência
    api/notes/, api/notes/[id]/          # proxy BFF para o /api/notes do Spring
    health/                              # healthcheck do Docker
    og/                                  # imagem OG dinâmica (satori + resvg)
    sitemap.xml/, robots.txt/
  lib/
    components/
      ui/                                # kit copy-in, seu, edite à vontade
      site-header.svelte, language-switcher.svelte, theme-toggle.svelte
      seo.svelte, json-ld.svelte
    server/
      api-client.ts, spring-types.ts     # único código que fala com o Spring
      auth-cookies.ts, session.ts, require-user.ts
      env.ts, logger.ts, api-error-message.ts
    schemas.ts                           # schemas zod (mensagens i18n-aware)
    notes-client.ts                      # wrapper de fetch client-side para /api/notes
    paraglide/                           # gerado, não editar
  hooks.server.ts                        # middleware de locale + resolução de sessão + log de requisições
messages/
  en.json, pt.json
tests/
  i18n.e2e.ts, auth.e2e.ts, notes.e2e.ts
```

## Começando (Docker, recomendado)

Precisa de um `back-template-spring` rodando (veja o `docker compose up` daquele repo).

```bash
cp .env.example .env   # aponte SPRING_API_URL para o endereço do back-template-spring
docker compose up -d --build
```

App: [http://localhost:3000](http://localhost:3000).

## Começando (sem Docker)

```bash
cp .env.example .env   # aponte SPRING_API_URL para o seu backend
npm install
npm run dev
```

## Variáveis de ambiente

Veja `.env.example` para a lista completa e comentada.

| Variável         | Obrigatória | Propósito                                                                                                    |
| ---------------- | ----------- | ------------------------------------------------------------------------------------------------------------ |
| `SPRING_API_URL` | não         | URL base do back-template-spring; só server-side, nunca vai para o navegador. Padrão `http://localhost:8081` |
| `PUBLIC_APP_URL` | não         | URL pública deste app: links canonical, tags OG, sitemap                                                     |
| `LOG_LEVEL`      | não         | nível do pino: debug/info/warn/error; padrão `debug` em dev, `info` em prod                                  |

`src/lib/server/env.ts` valida essas variáveis com Zod na importação: uma URL malformada falha rápido com mensagem legível.

## Auth

Fluxo completo contra os endpoints `/auth/*` do Spring, tudo server-side (ver [Arquitetura](#arquitetura-por-que-um-bff)):

- `/register`, `/login`: email/senha
- `/verify-email?token=...`, `/forgot-password`, `/reset-password?token=...`
- `/account`: trocar senha, excluir conta (protegida)
- `src/lib/server/require-user.ts`: o único guard de rota, usado por toda load function de rota protegida; redireciona para `/login?redirectTo=...` sem sessão
- `src/lib/server/session.ts`: resolve `locals.user` a partir do cookie de access token a cada requisição, com refresh silencioso contra `/auth/refresh` quando expirado mas o refresh token ainda é válido
- Rate limiting em login/registro (5 req/min/IP) é imposto pelo próprio Spring, não duplicado aqui

## i18n

Locales ficam em `messages/en.json` / `messages/pt.json`. `en` é o padrão e sem prefixo (`/login`); `pt` é prefixado (`/pt/login`) via `strategy: ["url", "cookie", "baseLocale"]` do Paraglide em `vite.config.ts`. A strategy `"url"` é obrigatória para o prefixo realmente trocar o locale ativo, não só decorar a URL (o scaffold padrão omite isso). `src/lib/components/language-switcher.svelte` é o seletor do header, usando `localizeHref`/`getLocale` do `#lib/paraglide/runtime.js` gerado. `src/lib/schemas.ts` exporta **funções fábrica** de schema (não schemas estáticos) para que as mensagens de erro do Zod sejam lidas do Paraglide no momento da validação/requisição, no locale atual, não fixadas no carregamento do módulo.

## Requisições e logging

- **Logging server-side**: `logger` de `src/lib/server/logger.ts` (Pino). Legível em `npm run dev`, JSON estruturado em Docker/prod. `src/hooks.server.ts` loga uma linha por requisição (método/path/status/ms) e todo erro não tratado do servidor.
- **Servidor → Spring**: sempre via `apiFetch` em `src/lib/server/api-client.ts`: um único formato de `ApiError` (`code`/`message`/`details`, batendo com o `GlobalExceptionHandler` do Spring), nunca um `fetch` cru espalhado pelas rotas.
- **Cliente → API própria deste app**: `src/lib/notes-client.ts` é o padrão: `fetch` simples para o `/api/notes` same-origin (autenticado via cookie automaticamente), envolvido em `createQuery`/`createMutation` do TanStack Query em `src/routes/notes/+page.svelte` para cache/loading/retry em vez de `$state` + `$effect` na mão.

## Exemplo de recurso CRUD

`/notes` (`src/routes/notes`, `src/routes/api/notes*`) é uma implementação de referência completa: `/api/notes` do Spring → proxy BFF `/api/notes` deste app → `notes-client.ts` → TanStack Query → uma `Table` com sort/paginação. Copie esse formato para sua primeira feature de verdade, depois apague `/notes` (a rota e o proxy `api/notes`) quando não precisar mais da referência.

## SEO

`src/lib/components/seo.svelte` renderiza `<title>`, descrição, link canonical e tags OG/Twitter por página (basta usar em qualquer `+page.svelte`, ver `src/routes/+page.svelte`). `src/lib/components/json-ld.svelte` renderiza um bloco `<script>` de JSON-LD a partir de um objeto simples (valores escapados contra injeção na tag script). `src/routes/sitemap.xml` e `src/routes/robots.txt` são rotas `+server.ts` geradas. Adicione novos paths públicos em `PUBLIC_PATHS` em `sitemap.xml/+server.ts`. `src/routes/og/+server.ts` renderiza um PNG de verdade por requisição via satori + resvg, usando a fonte empacotada `static/fonts/Roboto-Bold.woff` (licença OFL, ver `static/fonts/Roboto-OFL.txt`). `static/llms.txt` dá a agentes de IA/ferramentas de IDE um resumo curto e estruturado do projeto.

## Testes

- **Unitário/componente** (`npm run test:unit`): Vitest. `src/lib/schemas.test.ts` (lógica de validação pura) e `src/lib/components/ui/table.svelte.test.ts` (comportamento de sort, via vitest-browser-svelte) são os exemplos.
- **E2E** (`npm run test:e2e`): Playwright, `workers: 1` de propósito: o Spring limita `/auth/login` e `/auth/register` a 5 req/min/IP, então workers paralelos estourariam esse limite e deixariam testes não relacionados instáveis.
  - `tests/i18n.e2e.ts`: troca o locale pelo header, checa conteúdo traduzido e o prefixo da URL
  - `tests/auth.e2e.ts`: validação client-side e toast de login falho sempre rodam (sem precisar de backend); registro/login com usuário seedado só rodam quando `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD` estão setados (ver job de CI abaixo)
  - `tests/notes.e2e.ts`: cria/edita/exclui uma nota, condicionado do mesmo jeito
  - `playwright.config.ts` reaproveita um dev server já rodando localmente (`reuseExistingServer`) ou builda e sobe um sozinho em CI

Para rodar os testes condicionados localmente: suba o back-template-spring, registre um usuário, verifique-o (modo dev loga o link de verificação no console do Spring em vez de enviar email), depois `E2E_TEST_EMAIL=... E2E_TEST_PASSWORD=... npm run test:e2e`.

## CI/CD

`.github/workflows/ci.yml` roda três jobs a cada push/PR:

1. **build**: `npm ci`, `npm audit`, lint, `svelte-check`, testes unitários, `npm run build`
2. **docker**: builda a imagem de produção (`docker/build-push-action`, sem push) para pegar quebra no Dockerfile cedo
3. **e2e**: faz checkout do `back-template-spring` junto com este repo, sobe ele via seu próprio `docker compose`, registra e verifica via SQL um usuário de teste, depois roda a suíte Playwright completa contra um app buildado e rodando

Dependabot (`.github/dependabot.yml`) checa npm, GitHub Actions e o Dockerfile semanalmente.

## Docker

- `Dockerfile`: multi-stage (`deps` → `build` → `runtime`) em `node:22-alpine`, rodando como o usuário non-root `node` já embutido na imagem. O `npm ci` de runtime usa `--ignore-scripts` já que o script `prepare` (Husky) não tem nada para anexar dentro de um container.
- `docker-compose.yml`: um único serviço `app` (sem banco aqui, o back-template-spring tem o Postgres dele próprio), com healthcheck via `/health`. `SPRING_API_URL` tem padrão `http://host.docker.internal:8081` para alcançar um container Spring rodando via o compose daquele repo no host.

## Scripts

| Script              | Propósito                      |
| ------------------- | ------------------------------ |
| `npm run dev`       | Inicia o dev server            |
| `npm run build`     | Build de produção              |
| `npm run preview`   | Preview do build de produção   |
| `npm run lint`      | Prettier check + ESLint        |
| `npm run format`    | Formata com Prettier           |
| `npm run check`     | `svelte-check`                 |
| `npm run test:unit` | Vitest (unitário + componente) |
| `npm run test:e2e`  | Playwright E2E                 |
| `npm test`          | `test:unit` depois `test:e2e`  |

## Usando como template

1. Clique em "Use this template" no GitHub
2. Atualize o nome no `package.json` e este README
3. `cp .env.example .env`, defina `SPRING_API_URL` para o seu backend
4. `npm install && npm run dev`
5. Apague `/notes` (rota + proxy `api/notes`) depois de copiar o padrão para sua primeira feature
6. Adicione/remova locales em `messages/` e no array `locales` de `project.inlang/settings.json`

## Notas de design e pegadinhas

- **A strategy padrão do Paraglide não inclui `"url"`**: o scaffold `sv add paraglide` vem com `strategy: ["cookie", "globalVariable", "baseLocale"]`, então visitar `/pt/login` renderiza em inglês até adicionar `"url"` no array de strategy em `vite.config.ts`. Pego pelo `tests/i18n.e2e.ts` durante a construção deste template; veja esse teste se isso regredir de novo.
- **O modo padrão de trailing-slash do SvelteKit redireciona `/pt/` → `/pt`**: `localizeHref('/', { locale: 'pt' })` retorna `/pt/`; liste a URL canonical pós-redirect no `sitemap.xml` (já tratado) e afirme a forma sem barra nos testes.
- **Um componente `<Button href={...}>`, não `<a><Button/></a>`**: aninhar um `<button>` interativo dentro de um `<a>` é HTML inválido e quebra o `getByRole` do Playwright (dois elementos batem com o mesmo nome acessível). `src/lib/components/ui/button.svelte` renderiza um `<a>` quando `href` é passado.
- **`novalidate` em todo formulário**: a validação nativa do navegador (ex: `type="email"`) pode bloquear o evento `submit` antes do `use:enhance`/superforms rodar, então as mensagens de validação do próprio app (traduzidas, testadas) nunca aparecem. Todo formulário deste template usa `novalidate` e depende só do schema Zod.
- **Imagem OG dinâmica precisa de um arquivo de fonte de verdade, e fontes variáveis não funcionam**: o parser de fonte do satori (`@shuding/opentype.js`) lança erro numa tabela `fvar` de fonte variável. `static/fonts/Roboto-Bold.woff` é um peso estático (não variável), buscado uma vez e cacheado em `src/routes/og/+server.ts` via `fetch('/fonts/...')` do próprio app em vez de um caminho de filesystem: um caminho fixo quebra depois que o `adapter-node` move o build output.
- **O script `prepare` do Husky quebra `npm ci --omit=dev` no Docker**: o `husky` é ele mesmo uma devDependency; o install de produção do estágio de runtime precisa de `--ignore-scripts` ou o build falha com `husky: not found`.
