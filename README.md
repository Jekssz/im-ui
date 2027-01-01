# @jekssz/im-ui

Pacote privado de componentes compartilhados para aplicações Next.js, shadcn/ui e Tailwind CSS v4. O pacote fornece componentes sem rotas ou regras de negócio e usa o escopo GitHub `@jekssz`.

## Desenvolvimento

Requisitos: Node.js 20 ou posterior e Yarn 4 via Corepack, fixado em `packageManager`.

```sh
yarn install
yarn typecheck
yarn build
yarn workspace im-ui-playground build
```

`yarn playground` faz um build inicial do pacote e inicia o watch do TypeScript junto com `next dev`. O playground importa `@jekssz/im-ui` como consumidor, através dos arquivos compilados em `dist`.

No playground, acesse `/data-grid` para experimentar busca, filtro, seleção e paginação com dados fictícios.

Componentes ficam em `src/components`, hooks em `src/hooks` e utilitários em `src/lib`. Os subpaths públicos seguem o nome do arquivo, por exemplo `@jekssz/im-ui/modal`, `@jekssz/im-ui/alert` e `@jekssz/im-ui/page-shell`. Imports entre arquivos do pacote devem ser relativos.

Consulte [ARCHITECTURE.md](./ARCHITECTURE.md) para os padrões de arquitetura, composição de componentes, estilos e exports públicos.

Cada componente público deve ter seu subpath público resolvido em `package.json`. Primitivas em `src/components/primitives` são internas. Componentes públicos organizados em pastas usam exports explícitos para seus arquivos compilados e declarações, como `@jekssz/im-ui/data-grid`.

## Adicionar componentes Shadcn

A configuração na raiz instala componentes Shadcn em `src/components/primitives`, dentro do pacote compartilhado. Execute na raiz:

```sh
yarn dlx shadcn@latest add label -c .
```

Substitua `label` pelo componente desejado. O CLI pode adicionar dependências ao pacote raiz. O `playground/` é apenas para validar o uso dos componentes e não é o destino da instalação.

## Tabs

Use o componente como composição: `Tabs.Root` controla o estado, enquanto `Tabs.List`, `Tabs.Trigger` e `Tabs.Content` definem a interface.

```tsx
import { Tabs } from "@jekssz/im-ui/tabs";

<Tabs.Root defaultValue="account">
  <Tabs.List variant="line">
    <Tabs.Trigger value="account">Conta</Tabs.Trigger>
    <Tabs.Trigger value="security">Segurança</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="account">Configurações da conta</Tabs.Content>
  <Tabs.Content value="security">Configurações de segurança</Tabs.Content>
</Tabs.Root>
```

Passe `navigation` para `Tabs.Root` para exibir controles de navegação na lista quando houver mais de uma aba.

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

`Modal` é controlado pela aplicação. Atualize `open` em `onOpenChange` para abrir e fechar o diálogo:

```tsx
import { useState } from "react";
import { Modal } from "@jekssz/im-ui/modal";

function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Abrir detalhes</button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Detalhes do pedido"
        description="Confira as informações antes de continuar."
      >
        <p>Pedido #1234</p>
        <button type="button" onClick={() => setOpen(false)}>Fechar</button>
      </Modal>
    </>
  );
}
```

`Alert` exibe uma mensagem com uma das variantes disponíveis:

```tsx
import { Alert } from "@jekssz/im-ui/alert";

<Alert variant="success" title="Alterações salvas">
  Seus dados foram atualizados.
</Alert>
```

`PageShell` organiza título, ações opcionais e o conteúdo principal da página:

```tsx
import { PageShell } from "@jekssz/im-ui/page-shell";

<PageShell title="Pedidos" actions={<button type="button">Novo pedido</button>}>
  <p>Conteúdo da página.</p>
</PageShell>
```

## NavTabs

`NavTabs` oferece abas com setas de navegação. O subpath exporta `Tabs`; importe com alias para deixar o nome explícito:

```tsx
import { Tabs as NavTabs } from "@jekssz/im-ui/nav-tabs";

<NavTabs.Root defaultValue="overview">
  <div className="flex items-stretch">
    <NavTabs.List aria-label="Seções do relatório">
      <NavTabs.Trigger value="overview">Visão geral</NavTabs.Trigger>
      <NavTabs.Trigger value="activity">Atividade</NavTabs.Trigger>
    </NavTabs.List>
    <NavTabs.Navigation />
  </div>
  <NavTabs.Content value="overview">Resumo do relatório.</NavTabs.Content>
  <NavTabs.Content value="activity">Atividade recente.</NavTabs.Content>
</NavTabs.Root>
```

## SearchField

`SearchField` pode fazer uma busca simples ou apresentar opções para escolher o campo pesquisado:

```tsx
import { SearchField } from "@jekssz/im-ui/search-field";

<SearchField
  options={[
    { value: "name", label: "Nome", operator: "contém" },
    { value: "email", label: "E-mail", operator: "contém" },
  ]}
  placeholder="Buscar clientes"
  onSearch={(result) => console.log(result)}
/>
```

## ExpandableButton

`ExpandableButton` mostra o texto ao focar ou passar o mouse; `content="expanded"` mantém o texto visível:

```tsx
import { Search } from "lucide-react";
import { ExpandableButton } from "@jekssz/im-ui/expandable-button";

<ExpandableButton icon={<Search />} content="expanded" onClick={openSearch}>
  Buscar
</ExpandableButton>
```

## AuthGate

`AuthGate` reúne slots para montar uma tela de autenticação. O consumidor controla os valores e o envio do formulário:

```tsx
import { useState } from "react";
import { AuthGate } from "@jekssz/im-ui/auth-gate";

function LoginForm() {
  const [email, setEmail] = useState("");

  return (
    <AuthGate.Root>
      <AuthGate.Section>
        <AuthGate.Brand src="/logo.svg" alt="Minha marca" width={160} height={48} />
        <AuthGate.Form onSubmit={(event) => { event.preventDefault(); submitLogin(email); }}>
          <AuthGate.Input
            variant="email"
            label="E-mail"
            value={email}
            onChange={setEmail}
            placeholder="voce@exemplo.com"
            autoFocus={false}
          />
          <AuthGate.SubmitButton>Continuar</AuthGate.SubmitButton>
        </AuthGate.Form>
      </AuthGate.Section>
    </AuthGate.Root>
  );
}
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

## Feed.Chart.List

`Feed.Chart.List` é uma tabela genérica composta para listas de visualização de dados. Ela recebe linhas e renderizadores por props; ordenação e paginação local são controladas pela composição. O consumidor controla a visibilidade e fornece callbacks para ler/salvar preferências. O componente não busca dados nem acessa rotas ou armazenamento.

```tsx
import { Feed } from "@jekssz/im-ui/feed";

<Feed.Chart.List.Root
  rows={rows}
  columns={columns}
  getRowId={(row) => row.id}
  defaultSort={{ columnId: "name", direction: "asc" }}
  pageSize={10}
  hiddenColumnIds={hiddenColumnIds}
  onHiddenColumnIdsChange={saveHiddenColumnIds}
  loading={loading}
  loadingMessage="Carregando registros…"
  emptyMessage="Nenhum registro encontrado."
>
  <Feed.Chart.List.ColumnVisibility />
  <Feed.Chart.List.Table />
  <Feed.Chart.List.Pagination itemLabel="registros" />
</Feed.Chart.List.Root>
```

Cada coluna define `id`, `label` e `renderCell`; `compare` habilita ordenação e recebe o comparador específico do consumidor. `pageSize` define paginação client-side. `sort`, `page`, callbacks e `resetKey` podem controlar/ajustar o estado. Para persistir visibilidade, o consumidor carrega e grava `hiddenColumnIds` em seu serviço.

`PageStructure` oferece slots para compor o cabeçalho e o conteúdo da página. `Root` organiza os elementos do topo; `BackButton` recebe o destino da navegação; `Section` exige um `name` e pode agrupar título, tag e texto. Importe de `@jekssz/im-ui/page-structure`.

```tsx
import { PageStructure } from "@jekssz/im-ui/page-structure";

<PageStructure.Root>
  <PageStructure.BackButton backHref="/" backLabel="Voltar para início" />
  <PageStructure.Section name="pedidos">
    <PageStructure.Tag>Operações</PageStructure.Tag>
    <PageStructure.Title>Pedidos</PageStructure.Title>
    <PageStructure.Text>Acompanhe e gerencie os pedidos da sua equipe.</PageStructure.Text>
  </PageStructure.Section>
</PageStructure.Root>

<PageStructure.Main>
  <PageStructure.Section name="lista-de-pedidos">
    {/* filtros e tabela de pedidos */}
  </PageStructure.Section>
</PageStructure.Main>
</PageStructure.Root>
```

`Header` também segue a composição por slots e está disponível em `@jekssz/im-ui/header`. O consumidor fornece a marca, o título da página, o callback do menu móvel e o conteúdo/ações da conta, mantendo rotas e regras da aplicação fora do pacote.

```tsx
import { Header } from "@jekssz/im-ui/header";

<Header.Root>
  <Header.MenuButton onClick={openMenu} />
  <Header.Brand brand="Minha marca" title={pageTitle} />
  <Header.Account.Root>
    <Header.Account.Trigger name={user?.name} />
    <Header.Account.Content>
      <Header.Account.Header>
        <div>
          <Header.Account.Title>Minha conta</Header.Account.Title>
          <Header.Account.Description>Seus dados e configurações.</Header.Account.Description>
        </div>
        <Header.Account.CloseButton />
      </Header.Account.Header>
      <Header.Account.Body>
        <Header.Account.Identity name={user?.name} email={user?.email} />
        <Header.Account.Navigation>{/* links do consumidor */}</Header.Account.Navigation>
      </Header.Account.Body>
      <Header.Account.Footer>{/* ações do consumidor */}</Header.Account.Footer>
    </Header.Account.Content>
  </Header.Account.Root>
</Header.Root>
```

`Sidebar` fornece slots para a navegação lateral desktop e móvel em `@jekssz/im-ui/sidebar`. O `Root` pode ser controlado por `collapsed` e `mobileOpen`; os itens recebem `href`, `label`, `icon` e `active` do consumidor, mantendo rotas e regras de acesso fora da biblioteca.

```tsx
import { Sidebar } from "@jekssz/im-ui/sidebar";

<Sidebar.Root
  collapsed={collapsed}
  onCollapsedChange={setCollapsed}
  mobileOpen={mobileOpen}
  onMobileOpenChange={setMobileOpen}
>
  <Sidebar.Mobile.Trigger />
  <Sidebar.Mobile.Root>
    <Sidebar.Mobile.Header>
      <Sidebar.Brand>{brand}</Sidebar.Brand>
      <Sidebar.Mobile.CloseButton />
    </Sidebar.Mobile.Header>
    <Sidebar.Navigation.Root mobile>
      {items.map((item) => <Sidebar.Navigation.Item key={item.href} {...item} />)}
    </Sidebar.Navigation.Root>
    <Sidebar.Footer compact={false}>{mobileFooter}</Sidebar.Footer>
  </Sidebar.Mobile.Root>

  <Sidebar.Desktop.Root>
    <Sidebar.Desktop.Header>
      {!collapsed ? <Sidebar.Brand>{brand}</Sidebar.Brand> : null}
      <Sidebar.Desktop.CollapseButton />
    </Sidebar.Desktop.Header>
    <Sidebar.Navigation.Root>
      {items.map((item) => <Sidebar.Navigation.Item key={item.href} {...item} />)}
    </Sidebar.Navigation.Root>
    <Sidebar.Footer>{desktopFooter}</Sidebar.Footer>
  </Sidebar.Desktop.Root>
</Sidebar.Root>
```

`DevFooter` oferece slots para compor um rodapé de atribuição em `@jekssz/im-ui/dev-footer`. O SVG da marca Impuls Lab está incluído localmente no pacote, então o consumidor não precisa configurar um domínio de imagem remoto:

```tsx
import { DevFooter } from "@jekssz/im-ui/dev-footer";

<DevFooter.Root>
  <DevFooter.Content>
    <span>Feito com muito</span>
    <DevFooter.CupIcon />
    <span>por</span>
    <DevFooter.Link href="https://www.impulslab.com.br" aria-label="Visitar o site da Impuls Lab">
      <DevFooter.ImpulsLabLogo />
    </DevFooter.Link>
  </DevFooter.Content>
</DevFooter.Root>
```

O seletor de período reutilizável está disponível em `@jekssz/im-ui/date-filter/date-filter` como `DateFilter`, seguindo o padrão de componentes compostos. O `Root` recebe as opções de período, datas controladas, data máxima e callbacks; seus filhos definem a composição da barra e do intervalo personalizado:

```tsx
import { DateFilter } from "@jekssz/im-ui/date-filter/date-filter";

<DateFilter.Root
  ariaLabel="Período"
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
  <DateFilter.Toolbar className="flex flex-wrap items-center justify-between gap-3">
    <DateFilter.Presets />
  </DateFilter.Toolbar>
  <DateFilter.CustomRange>
    <DateFilter.YearSelect />
    <DateFilter.MonthSelect />
    <DateFilter.StartDateInput />
    <DateFilter.EndDateInput />
    <DateFilter.ApplyButton />
    <DateFilter.Error />
  </DateFilter.CustomRange>
</DateFilter.Root>
```

## Instalação e autenticação

Configure o registry no projeto consumidor, sem salvar tokens no repositório. O token deve ter acesso de leitura ao GitHub Packages e ficar na configuração local/CI do usuário.

### Yarn 4

No `.yarnrc.yml` do projeto consumidor, configure o registry e a variável de ambiente do token, sem salvar o valor do token no repositório:

```yaml
npmScopes:
  jekssz:
    npmRegistryServer: "https://npm.pkg.github.com"
    npmAlwaysAuth: true
    npmAuthToken: "${NODE_AUTH_TOKEN}"
```

Defina `NODE_AUTH_TOKEN` no ambiente local ou no secret do CI com permissão de leitura ao GitHub Packages. Instale o pacote com:

```sh
yarn add @jekssz/im-ui
```
## Versionamento e publicação

Atualize `version` no `package.json` seguindo SemVer e registre as mudanças no sistema de release adotado pelo time. Para validar o conteúdo antes de publicar:

```sh
yarn build
yarn pack --dry-run
```

O pacote publica em `https://npm.pkg.github.com` usando `publishConfig`. Configure `NODE_AUTH_TOKEN` com permissão de escrita no ambiente do mantenedor e publique manualmente:

```sh
yarn npm publish
```

O lifecycle `prepack` compila `dist` automaticamente. O tarball inclui apenas `dist`, `package.json`, `README.md` e `LICENSE`.

## Repositórios consumidores

Cada monorepo consumidor mantém sua própria aplicação e instala uma versão publicada do pacote. Além da autenticação, declare `next`, `react`, `react-dom` e `tailwindcss` compatíveis, configure `transpilePackages`, aponte `@source` ao `dist` instalado, defina os tokens semânticos e importe sua folha CSS global no layout raiz do Next.js.
