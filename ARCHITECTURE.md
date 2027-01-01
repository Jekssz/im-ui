# Arquitetura do projeto

## Objetivo e limites

`@jekssz/im-ui` é um pacote de componentes reutilizáveis para aplicações consumidoras independentes. A biblioteca oferece UI e APIs de composição; rotas, regras de negócio e dados específicos pertencem aos consumidores. `playground/` é somente uma aplicação de demonstração e não faz parte do pacote publicado.

## Organização do código

- `src/components/`: componentes públicos e seus componentes internos.
- `src/components/primitives/`: primitivas compartilhadas usadas na implementação dos componentes.
- `src/hooks/`: hooks compartilhados entre áreas da biblioteca.
- `src/lib/`: utilitários sem UI, como `cn` para compor classes.
- `playground/`: aplicação Next.js para demonstrar o pacote como consumidor via `workspace:*` e `dist`.
- `dist/`: saída gerada do build; não editar manualmente.

Componentes compostos com estado ou partes relacionadas podem ser organizados em uma pasta própria, contendo a composição pública, suas partes e, quando necessário, o provider de estado.

## Padrão de componentes

Novos componentes devem seguir o **Compound Components Pattern (Padrão de Componentes Compostos)**. Exponha uma API hierárquica através de um objeto de composição, com `Root` como ponto de entrada e partes nomeadas conforme sua função. O `DataGrid` é a referência do padrão:

```tsx
<DataGrid.Root>
  <DataGrid.Header.Root>
    <DataGrid.Header.Searcher />
  </DataGrid.Header.Root>
  <DataGrid.Content.Root>
    <DataGrid.Content.Table>{/* conteúdo fornecido pelo consumidor */}</DataGrid.Content.Table>
  </DataGrid.Content.Root>
</DataGrid.Root>
```

`Feed.Chart.List` é outra composição pública para tabelas de visualização de dados. Ela recebe linhas e colunas genéricas e callbacks do consumidor. Busca de dados, formatação e adaptadores de persistência não pertencem ao componente. Sua API é independente do `DataGrid`, que mantém os controles associados à URL e seleção existentes.

- Mantenha estado compartilhado no `Root` ou em um provider privado à composição; as partes relacionadas acessam esse estado pelo contexto.
- Faça hooks de contexto falharem explicitamente quando usados fora do `Root` correspondente.
- Prefira composição com `children` e props/slots a APIs monolíticas ou a decisões de negócio dentro do componente.
- Encaminhe atributos HTML relevantes, aceite `className` quando apropriado e use `cn` para mesclar classes.
- Use `class-variance-authority` para variantes visuais relacionadas, em vez de duplicar componentes por variação.
- Mantenha os tipos públicos explícitos e preserve os tipos dos elementos HTML subjacentes.

## Estado e dependências de framework

Componentes devem permanecer agnósticos às regras de negócio do consumidor. Quando uma composição precisa de estado, mantenha-o local àquela composição. Por exemplo, seleção de linhas pertence ao contexto do Data Grid.

Uma parte que usa hooks de React, APIs do navegador, Radix interativo ou navegação do Next.js deve estar em um módulo client com a diretiva `"use client"`. Preserve essa diretiva no código emitido. Não marque como client módulos que não dependem de comportamento client.

Controles do Data Grid que usam `next/navigation` devem ser renderizados dentro do App Router do Next.js. A biblioteca pode expor os controles, mas os consumidores permanecem responsáveis pelo roteamento e pelos dados da aplicação.

## Estilos e tema

- Use Tailwind CSS com tokens semânticos, como `bg-background`, `text-foreground`, `border-border`, `text-muted-foreground` e `text-destructive`.
- Não fixe cores de produto nos componentes; temas e valores dos tokens pertencem ao consumidor.
- O pacote não fornece uma folha CSS global. O consumidor configura Tailwind CSS v4, define os tokens e aponta `@source` para o `dist` instalado.
- O playground configura seus próprios tokens de demonstração em `playground/app/globals.css`.

## API pública e build

- Importe módulos internos do pacote usando caminhos relativos, exceto os aliases `#components/*`, `#lib/*` e `#hooks/*` gerados pelo Shadcn. Esses aliases são resolvidos para `src/` pelo TypeScript e para `dist/` por `package.json#imports`, sem depender de aliases do consumidor.
- A configuração Shadcn da raiz instala componentes em `src/components/primitives`; `playground/` é somente um consumidor de demonstração.
- Primitivas internas não são subpaths públicos. O bloqueio de `./primitives/*` no mapa de exports prevalece sobre o export curinga.
- Todo componente público deve ter um subpath resolvido em `package.json`; primitivas internas não são exportadas.
- Componentes em pastas precisam de um export explícito para o JavaScript compilado e sua declaração TypeScript em `dist`. Exemplo: `@jekssz/im-ui/data-grid` aponta para `dist/components/data-grid/data-grid.js` e `data-grid.d.ts`.
- O build usa `tsconfig.build.json`, com `src/` como raiz, `dist/` como saída e declarações TypeScript.
- Mantenha React, React DOM, Next.js e Tailwind CSS como peer dependencies; dependências usadas internamente pelo pacote devem estar declaradas no pacote.

## Playground e distribuição

O playground é um consumidor de demonstração, não uma dependência arquitetural dos componentes. O tarball inclui `dist`, `package.json`, `README.md` e `LICENSE`; não deve incluir o playground, fontes ou arquivos de desenvolvimento. Nunca armazene tokens ou credenciais no repositório.
