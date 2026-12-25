# Contexto persistente para agentes e contribuidores

## Projeto

- Este repositório é o pacote compartilhado privado `@jekssz/im-ui`, publicado no GitHub Packages sob o usuário/owner GitHub `jekssz`.
- Ele contém somente componentes compartilhados entre monorepos independentes. Não mova as aplicações consumidoras para este repositório.
- `playground/` é apenas um app local Next.js de demonstração e nunca deve entrar no tarball.
- O pacote usa pnpm; `pnpm-workspace.yaml` inclui a raiz e `playground/`. O playground consome `@jekssz/im-ui` via `workspace:*` e importa o `dist` compilado.
- Consulte [ARCHITECTURE.md](./ARCHITECTURE.md) para os padrões de arquitetura e composição de componentes do projeto.

## Comandos

- `pnpm install`: instalar dependências do workspace.
- `pnpm typecheck`: verificar tipos do pacote.
- `pnpm build`: compilar `src/` para `dist/`, incluindo declarações TypeScript.
- `pnpm --dir playground build`: validar o build de produção do playground.
- `pnpm playground`: fazer o build inicial e iniciar em paralelo o `tsc --watch` e `next dev`.
- `pnpm pack --dry-run`: conferir o conteúdo do tarball; deve conter `dist`, `package.json` e documentação/licença, sem `playground`, fontes ou arquivos de desenvolvimento.
- Não publicar sem pedido explícito. O lifecycle `prepack` executa o build.

## Organização e exports

- Componentes: `src/components/`; hooks: `src/hooks/`; utilitários: `src/lib/`.
- O build usa `tsconfig.build.json`, `rootDir: src`, `outDir: dist`, `declaration: true`.
- Imports entre módulos do pacote são relativos. Evite aliases `@/` para que os arquivos emitidos em `dist` sejam resolvidos por consumidores externos.
- Exports públicos usam subpaths derivados dos arquivos: `@jekssz/im-ui/modal`, `@jekssz/im-ui/alert` e `@jekssz/im-ui/page-shell`.
- Cada componente deve ter seu subpath público resolvido em `package.json`. Para componentes em pastas, configure um export explícito que aponte para os arquivos compilados e suas declarações, como `@jekssz/im-ui/data-grid`.
- Preserve diretivas como `"use client"` nos módulos client (por exemplo, Modal baseado em Radix Dialog).
- Componentes atuais: `Modal` controlado (`open`, `onOpenChange`, `title`, `description?`, `children`, `className?`, `contentProps?`); `Alert` com variantes `default`, `destructive`, `success`; `PageShell` com `title`, `actions?`, `children`, `className?`.
- Para novas variantes, prefira props/slots e `class-variance-authority`. Não incluir API, regras de negócio ou rotas próprias dos consumidores.

## Estilos e tema

- Componentes usam classes Tailwind semânticas como `bg-background`, `text-foreground`, `text-primary`, `border-border`, `text-muted-foreground` e `text-destructive`; não introduza cores fixas nas classes dos componentes.
- Tailwind CSS v4 é responsabilidade do consumidor. O consumidor importa Tailwind na sua folha global, define os tokens semânticos em `@theme` e aponta `@source` para `node_modules/@jekssz/im-ui/dist`.
- O playground implementa tokens de demonstração claro/escuro em `playground/app/globals.css` e aponta `@source` para `../../dist`.
- O consumidor Next precisa configurar `transpilePackages: ["@jekssz/im-ui"]` e importar sua folha global no layout raiz.
- Atualmente não é necessário importar `tw-animate-css`; não adicione classes que dependem dele sem também atualizar dependências e README.

## Consumidores e publicação

- Registry: `https://npm.pkg.github.com`; `.npmrc` mapeia `@jekssz` para esse registry.
- Nunca grave tokens no repositório. Consumidores configuram token de leitura no ambiente do usuário/CI (`NODE_AUTH_TOKEN`) e credenciais em `.npmrc`/`.yarnrc.yml` fora do controle de versão.
- `react`, `react-dom`, `next` e `tailwindcss` são peer dependencies e também dev dependencies para desenvolvimento/build.
- Ao alterar componentes, exports, tokens, instalação ou scripts, atualize `README.md` e esta memória de projeto quando necessário.
- Antes de considerar uma mudança pronta para release, rode typecheck, build do pacote, build do playground e conferência do tarball. O pacote não foi publicado por este trabalho.
