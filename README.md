# @jekssz/im-ui

Pacote privado de componentes compartilhados para aplicações Next.js, shadcn/ui e Tailwind CSS v4. O pacote fornece componentes sem rotas ou regras de negócio e usa o escopo GitHub `@jekssz`.

## Desenvolvimento

Requisitos: Node.js 20 ou posterior e pnpm 9 ou posterior.

```sh
pnpm install
pnpm typecheck
pnpm build
pnpm --dir playground build
```

`pnpm playground` faz um build inicial do pacote e inicia o watch do TypeScript junto com `next dev`. O playground importa `@jekssz/im-ui` como consumidor, através dos arquivos compilados em `dist`.

No playground, acesse `/data-grid` para experimentar busca, filtro, seleção e paginação com dados fictícios.

Componentes ficam em `src/components`, hooks em `src/hooks` e utilitários em `src/lib`. Os subpaths públicos seguem o nome do arquivo, por exemplo `@jekssz/im-ui/modal`, `@jekssz/im-ui/alert` e `@jekssz/im-ui/page-shell`. Imports entre arquivos do pacote devem ser relativos.

Consulte [ARCHITECTURE.md](./ARCHITECTURE.md) para os padrões de arquitetura, composição de componentes, estilos e exports públicos.

Cada componente deve ter seu subpath público resolvido em `package.json`. Componentes organizados em pastas usam exports explícitos para seus arquivos compilados e declarações, como `@jekssz/im-ui/data-grid`.

## Tema e CSS no consumidor

O consumidor importa Tailwind v4 e define `@source` para o pacote instalado para que Tailwind encontre as classes dos componentes:

```css
@import "tailwindcss";
@source "../node_modules/@jekssz/im-ui/dist";

@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-muted-foreground: var(--muted-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
}

:root {
  --background: #ffffff;
  --foreground: #171717;
  --primary: #4f46e5;
  --muted-foreground: #6b7280;
  --destructive: #dc2626;
  --border: #e5e7eb;
}

[data-theme="dark"] {
  --background: #111827;
  --foreground: #f9fafb;
  --primary: #a5b4fc;
  --muted-foreground: #9ca3af;
  --destructive: #fca5a5;
  --border: #374151;
}
```

Use os tokens semânticos correspondentes no tema do projeto. O pacote não importa uma folha global, `tailwind.css` nem `tw-animate-css`; não há CSS adicional de animação a importar. Modal usa `@radix-ui/react-dialog`, incluído como dependência do pacote.

Ative a compilação do pacote no `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@jekssz/im-ui"],
};

export default nextConfig;
```

Importe componentes por subpath:

```tsx
import { Modal } from "@jekssz/im-ui/modal";
import { Alert } from "@jekssz/im-ui/alert";
import { PageShell } from "@jekssz/im-ui/page-shell";
```

O `DataGrid` fornece uma composição de tabela com seleção opcional, estados de carregamento/vazio, ações, paginação e controles de busca e filtros integrados aos parâmetros da URL. Importe-o de `@jekssz/im-ui/data-grid` e use dentro de um Client Component do Next.js:

```tsx
import { DataGrid } from "@jekssz/im-ui/data-grid";

<DataGrid.Root enableCheckbox>
  <DataGrid.Header.Root>
    <DataGrid.Header.Searcher placeholder="Buscar registros" />
  </DataGrid.Header.Root>
  <DataGrid.Content.Root>
    <DataGrid.Content.Table>{/* cabeçalho e linhas */}</DataGrid.Content.Table>
  </DataGrid.Content.Root>
</DataGrid.Root>
```

Os controles de busca, filtro e paginação usam `next/navigation`; o consumidor precisa renderizá-los dentro do roteador App do Next.js. Os primitivos internos do grid são empacotados junto com o componente.

O seletor de período reutilizável está disponível em `@jekssz/im-ui/feed/date-filter` como `FeedDateFilter`, seguindo o padrão de componentes compostos. O `Root` recebe as opções de período, datas controladas, data máxima e callbacks; seus filhos definem a composição da barra e do intervalo personalizado:

```tsx
import { FeedDateFilter } from "@jekssz/im-ui/feed/date-filter";

<FeedDateFilter.Root
  ariaLabel="Período do feed"
  options={options}
  selectedPreset={selectedPreset}
  customPreset="custom"
  onPresetChange={setSelectedPreset}
  startDate={startDate}
  endDate={endDate}
  onStartDateChange={setStartDate}
  onEndDateChange={setEndDate}
  onApply={applyRange}
  maxDate={maxDate}
  minYear={2022}
>
  <FeedDateFilter.Toolbar className="flex flex-wrap items-center justify-between gap-3">
    <FeedDateFilter.Presets />
  </FeedDateFilter.Toolbar>
  <FeedDateFilter.CustomRange>
    <FeedDateFilter.YearSelect />
    <FeedDateFilter.MonthSelect />
    <FeedDateFilter.StartDateInput />
    <FeedDateFilter.EndDateInput />
    <FeedDateFilter.ApplyButton />
    <FeedDateFilter.Error />
  </FeedDateFilter.CustomRange>
</FeedDateFilter.Root>
```

## Instalação e autenticação

Configure o registry no projeto consumidor, sem salvar tokens no repositório. O token deve ter acesso de leitura ao GitHub Packages e ficar na configuração local/CI do usuário.

### pnpm / npm

No `.npmrc` do projeto (sem token):

```ini
@jekssz:registry=https://npm.pkg.github.com
```

Configure `NODE_AUTH_TOKEN` na sessão ou no secret do CI. Uma configuração local de usuário pode associar o token ao host do GitHub Packages:

```ini
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Instale com:

```sh
pnpm add @jekssz/im-ui
# ou
npm install @jekssz/im-ui
```

### Yarn Berry (2+)

No `.yarnrc.yml` do projeto:

```yaml
npmScopes:
  jekssz:
    npmRegistryServer: "https://npm.pkg.github.com"
    npmAlwaysAuth: true
```

Configure `npmAuthToken` em arquivo de configuração do usuário/CI ou variável de ambiente, sem commitar o valor:

```yaml
npmAuthToken: "${NODE_AUTH_TOKEN}"
```

Instale com `yarn add @jekssz/im-ui`.

## Versionamento e publicação

Atualize `version` no `package.json` seguindo SemVer e registre as mudanças no sistema de release adotado pelo time. Para validar o conteúdo antes de publicar:

```sh
pnpm build
pnpm pack --dry-run
```

O pacote publica em `https://npm.pkg.github.com` usando `publishConfig`. Configure `NODE_AUTH_TOKEN` com permissão de escrita no ambiente do mantenedor e publique manualmente:

```sh
pnpm publish
```

O lifecycle `prepack` compila `dist` automaticamente. O tarball inclui apenas `dist`, `package.json`, `README.md` e `LICENSE`.

## Repositórios consumidores

Cada monorepo consumidor mantém sua própria aplicação e instala uma versão publicada do pacote. Além da autenticação, declare `next`, `react`, `react-dom` e `tailwindcss` compatíveis, configure `transpilePackages`, aponte `@source` ao `dist` instalado, defina os tokens semânticos e importe sua folha CSS global no layout raiz do Next.js.
