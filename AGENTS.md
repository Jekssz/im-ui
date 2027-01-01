# Contexto persistente para agentes e contribuidores

## Projeto

- Este repositório é o pacote compartilhado privado `@jekssz/im-ui`, publicado no GitHub Packages sob o usuário/owner GitHub `jekssz`.
- Ele contém somente componentes compartilhados entre monorepos independentes. Não mova as aplicações consumidoras para este repositório.
- `playground/` é apenas um app local Next.js de demonstração e nunca deve entrar no tarball.
- O pacote usa Yarn 4 via Corepack; `package.json` inclui a raiz e `playground/` no workspace. O playground consome `@jekssz/im-ui` via `workspace:*` e importa o `dist` compilado.
- Consulte [ARCHITECTURE.md](./ARCHITECTURE.md) para os padrões de arquitetura e composição de componentes do projeto.

## Comandos

- `yarn install`: instalar dependências do workspace.
- `yarn typecheck`: verificar tipos do pacote.
- `yarn build`: compilar `src/` para `dist/`, incluindo declarações TypeScript.
- `yarn workspace im-ui-playground build`: validar o build de produção do playground.
- `yarn playground`: fazer o build inicial e iniciar em paralelo o `tsc --watch` e `next dev`.
- `yarn pack --dry-run`: conferir o conteúdo do tarball; deve conter `dist`, `package.json` e documentação/licença, sem `playground`, fontes ou arquivos de desenvolvimento.
- Não publicar sem pedido explícito. O lifecycle `prepack` executa `yarn build`; publique com `yarn npm publish` usando `NODE_AUTH_TOKEN`.

## Organização e exports

- Componentes: `src/components/`; hooks: `src/hooks/`; utilitários: `src/lib/`.
- O build usa `tsconfig.build.json`, `rootDir: src`, `outDir: dist`, `declaration: true`.
- Imports entre módulos do pacote são relativos, exceto os aliases `#components/*`, `#lib/*` e `#hooks/*` usados pelos componentes gerados pelo Shadcn. Esses aliases mapeiam tipos para `src/` durante o desenvolvimento e módulos/declarations para `dist/` através de `package.json#imports`.
- O Shadcn é configurado na raiz para instalar componentes em `src/components/primitives`; use `yarn dlx shadcn@latest add <componente> -c .`. O `playground/` é apenas consumidor de demonstração.
- Primitivas não são exports públicos; o padrão curinga de `package.json` bloqueia `@jekssz/im-ui/primitives/*`.
- Exports públicos usam subpaths derivados dos arquivos: `@jekssz/im-ui/modal`, `@jekssz/im-ui/alert` e `@jekssz/im-ui/page-shell`.
- Cada componente público deve ter seu subpath resolvido em `package.json`; primitivas internas não recebem exports públicos. Para componentes públicos em pastas, configure um export explícito que aponte para os arquivos compilados e suas declarações, como `@jekssz/im-ui/data-grid`.
- Preserve diretivas como `"use client"` nos módulos client (por exemplo, Modal baseado em Radix Dialog).
- Componentes atuais: `Modal` controlado (`open`, `onOpenChange`, `title`, `description?`, `children`, `className?`, `contentProps?`); `Alert` com variantes `default`, `destructive`, `success`; `PageShell` com `title`, `actions?`, `children`, `className?`; `Feed.Chart.List` genérico e controlável, sem dependência de dados ou persistência do consumidor.
- Para novas variantes, prefira props/slots e `class-variance-authority`. Não incluir API, regras de negócio ou rotas próprias dos consumidores.

## Estilos e tema

- Componentes usam classes Tailwind semânticas como `bg-background`, `text-foreground`, `text-primary`, `border-border`, `text-muted-foreground` e `text-destructive`; não introduza cores fixas nas classes dos componentes.
- Tailwind CSS v4 é responsabilidade do consumidor. O consumidor importa Tailwind na sua folha global, define os tokens semânticos em `@theme` e aponta `@source` para `node_modules/@jekssz/im-ui/dist`.
- O playground implementa tokens de demonstração claro/escuro em `playground/app/globals.css` e aponta `@source` para `../../dist`.
- O consumidor Next precisa configurar `transpilePackages: ["@jekssz/im-ui"]` e importar sua folha global no layout raiz.
- Atualmente não é necessário importar `tw-animate-css`; não adicione classes que dependem dele sem também atualizar dependências e README.

## Consumidores e publicação

- Registry: `https://npm.pkg.github.com`; `.yarnrc.yml` mapeia o escopo `@jekssz` para esse registry.
- Nunca grave tokens no repositório. Consumidores configuram token de leitura no ambiente do usuário/CI (`NODE_AUTH_TOKEN`) e credenciais em `.yarnrc.yml` fora do controle de versão.
- `react`, `react-dom`, `next` e `tailwindcss` são peer dependencies e também dev dependencies para desenvolvimento/build.
- Ao alterar componentes, exports, tokens, instalação ou scripts, atualize `README.md` e esta memória de projeto quando necessário.
- Antes de considerar uma mudança pronta para release, rode typecheck, build do pacote, build do playground e conferência do tarball. O pacote não foi publicado por este trabalho.
