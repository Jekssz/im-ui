# Inventário de componentes de visualização

Escopo inspecionado: páginas e componentes de `apps/panel`, `apps/tracking` e `packages/ui` de `C:\oms\red-life-oms-v3`, além dos componentes e exports já presentes neste pacote. O inventário considera UI reutilizável; telas de negócio completas ficam no app. Nenhum código de componente foi alterado durante esta fase.

## Itens e ordem proposta

| # | Componente e caminho atual | Uso (páginas/componentes) | Dependências e imports do app | Acoplamento | Já existe no pacote? | Classificação | Nome proposto | Status |
|---:|---|---|---|---|---|---|---|---|
| 1 | Tabela de termos de pesquisa em `packages/ui/src/components/feed/google-ads-section.tsx`; a seção também existe em `apps/panel/src/components/feed/google-ads-section.tsx` | `/feed/ads`, usando a seção Google Ads como piloto | React, `TableSection`, `Cell`, `SortHeader`, `ColumnVisibilityControl`, preferências `@repo/utils/feed-column-preferences` e dados/tipos `@repo/utils/feed-ads` | Termos, campanhas, grupos, palavras-chave, métricas e formatação são específicos de Google Ads. Endpoint e persistência ficam no app. Só tabela/controles genéricos vão para o pacote | Parcial: `src/components/data-grid/*`; não cobre essa combinação sem dependência de URL | Separar; escopo escolhido pelo usuário | `Feed.Chart.List` | falhou: validação do app bloqueada |
| 2 | Controle de colunas: `packages/ui/src/components/feed/column-visibility-control.tsx`; preferências em `packages/utils/src/feed-column-preferences.ts` | Google Ads, Google/Meta Ads, GA4, pedidos, métricas e envios | React/DOM, `@repo/utils`; leitura/salvamento via `fetch` na API do painel | Endpoint, identidade do usuário, IDs de vista e políticas de persistência são do app | Não como módulo genérico de preferências; parte visual pode ser desacoplada | Separar; depende de decisão e desenho do item 1 | `Feed.Chart.List.ColumnVisibility`, com estado e callbacks/adaptador fornecidos pelo app | pendente |
| 3 | Gráficos em SVG: `packages/ui/src/components/feed/ga4-realtime-section.tsx` (`FunnelLineChart`, `TrafficChannelChart`), `packages/ui/src/components/feed/google-ads-section.tsx` (`DailySpendChart`) | `/feed/analytics`, `/feed/ads` e seções de GA4/Google Ads | React/SVG e tipos de analytics/ads do app; sem biblioteca de gráficos identificada nesses componentes | Cálculo, nomes de métricas, formatação e modelos de GA4/Ads são do app; geometria, escalas, eixos, legendas e acessibilidade podem ser visuais | Não há charts genéricos; existem tokens `chart-*` no tema do monorepo | Separar | `Feed.Chart.Line`, `Feed.Chart.Funnel` e `Feed.Chart.*` para formas genéricas de série | pendente |
| 4 | Cards de métricas: uso em `apps/panel/src/app/feed/{general,products,shipments}/page.tsx` e `packages/ui/src/components/feed/{orders-page,orders-metrics-page}.tsx`; implementação antiga `packages/ui/src/components/feed/metric-card.tsx` | Páginas gerais, produtos, envios, pedidos e métricas | React, ícones e conteúdo/formatadores do consumidor | A apresentação é genérica; valores, comparação e regras de cálculo vêm por props | Sim: `Feed.Card` em `src/components/feed/card.tsx` | Manter; preservar API pública existente | `Feed.Card` (já existente) | pendente |
| 5 | Ranking de produtos: `apps/panel/src/components/top-selling-products-grid.tsx` | `/feed/general` e `/feed/products` | React, `DataGrid`, tipos/formatadores de produto e valores de negócio | Dados e semântica de produto são do app; estrutura visual de ranking é separável | Parcial, pelo DataGrid; não há ranking genérico | Separar | `Feed.Chart.List` com ranking e células fornecidas pelo consumidor | pendente |
| 6 | Filtro de período: usos em `apps/panel/src/app/feed/{general,products,shipments}/page.tsx` e `packages/ui/src/components/feed/{orders-metrics-page,ga4-realtime-section,google-ads-section,meta-ads-section}.tsx` | Feed geral, produtos, envios, pedidos/métricas, analytics, Google Ads e Meta Ads | React, controles de formulário e callbacks de período | Presets e datas são props; regras de período e consultas seguem no app | Sim: `src/components/date-filter/date-filter.tsx` | Manter; conferir diferenças de presets/estilo por uso ao migrar outros itens | `DateFilter` (já existente) | pendente |
| 7 | Abas de exportação: `apps/panel/src/components/data-export-tabs.tsx` | `/data-export` | React; estado e conteúdo de operações de exportação | Seleção de operação e conteúdo são regras do app | Sim, parcialmente: `Tabs` em `src/components/tabs.tsx`; layout específico está no app | Separar | `Tabs` (já existente), mantendo composição e conteúdo no app | pendente |
| 8 | Carrossel de criativos: JSX e estado em `apps/panel/src/app/feed/general/page.tsx` | `/feed/general`, seção de criativos Meta | React, eventos de ponteiro/touch e imagens dos criativos | Dados, links e imagem são do app; navegação/viewport do carrossel são visuais | Não | Separar | `Feed.Carousel` (fora de `Feed.Chart`) | pendente |
| 9 | Estados visuais reutilizáveis de loading/vazio/erro: `packages/ui/src/components/base/{skeleton,alert}.tsx`; estados inline em páginas e componentes do painel/feed/tracking | Diversas páginas do painel, feed, planilhas e tracking | React, Tailwind e ícones pontuais | Texto e condição de estado vêm do app | Sim, parcialmente: `Skeleton`, `Alert` e `DataGrid.Content.Loading/Null`; mensagens inline ainda variam | Manter e reutilizar o que já existe; avaliar somente variações visuais repetidas | `Skeleton`, `Alert` e slots do `DataGrid` (existentes) | pendente |
| 10 | Progresso e prévia de importação: `apps/panel/src/components/{shipment-validation-progress,spreadsheet-validation-preview}.tsx` e barras/tabelas inline em `apps/panel/src/app/tasks/spreadsheets/{prices,products,shipments,skus}/page.tsx` | Quatro fluxos de importação de planilhas e validação de envios | React, parsing/validação, tipos de planilha e textos locais | Alto acoplamento a operações, erros e modelos de importação; só a barra/estrutura de tabela é visual | Parcial: Skeleton, Alert e DataGrid podem compor as telas; não há preview/progress genérico | Separar | `Progress` e `DataGrid` genéricos; manter previews e lógica no app | pendente |
| 11 | Seções e composição de páginas do feed: `packages/ui/src/components/feed/page/*`; estruturas inline no feed | `/feed`, `/feed/general`, `/feed/products`, `/feed/shipments`, analytics e anúncios | React e classes de layout | Títulos, ações e conteúdo são fornecidos pelas páginas | Sim: `Feed.Page` e `PageStructure` | Manter | `Feed.Page` / `PageStructure` (existentes) | pendente |
| 12 | Visualizações de tracking e status: `apps/tracking/src/components/{tracking-view,orders,delayed-package-notice,delivered-bdge-notice,no-result-notice}.tsx` | Home e rota `/pedido/[slug]` do tracking | React, tipos/status de pacote, serviços de tracking e ícones | Estados e copy dependem do negócio/logística; alertas e skeletons são genéricos | Parcial: `Alert` e `Skeleton` | Separar somente primitivas genéricas; manter a visualização de rastreio no app | `Alert` / `Skeleton` existentes | pendente |

## Análise detalhada da referência Google Ads

O arquivo de referência `packages/ui/src/components/feed/google-ads-section.tsx` tem quatro formatos de `<table>`; `BreakdownTable` aparece seis vezes. O usuário escolheu como referência a tabela de termos de pesquisa. A rota `/feed/ads` importa `apps/panel/src/components/feed/google-ads-section.tsx`, uma cópia de mesmo tamanho e conteúdo observado; ambas estão com alterações locais no working tree e não foram modificadas nesta análise.

| Tabela | Colunas | Paginação e ordenação | Visibilidade e dimensões | Estados |
|---|---|---|---|---|
| Breakdown (6 instâncias) | Segmento/label, Cliques, Investimento, Conversões | Local, 10 itens/página, somente estados/UF, cidades e horário; nesses casos ordena pelas 4 colunas. Dispositivos, redes e dia da semana não paginam nem ordenam | Seletor de colunas em todas as instâncias. Sem largura mínima explícita; largura automática dentro do scroll horizontal | Sem linhas: texto de carregamento ou vazio. Erro geral da consulta aparece fora da tabela |
| Campanhas | Campanha, Status, Impressões, Cliques, CTR, Investimento, Conversões, CPA, Taxa conv., Parc. impressões, Valor conv., ROAS | Sem paginação ou ordenação interativa; recebe sequência do overview | Seletor; `min-width: 1080px`; sem redimensionar/reordenar | Linha vazia usa `colSpan=12` e texto de carregamento ou vazio. Erro geral fora da tabela |
| Anúncios/criativos | Anúncio/criativo, Campanha, Grupo, Formato, Status, Impressões, Cliques, CTR, Investimento, Conversões, CPA, Taxa conv., Valor conv., ROAS | Sem paginação ou ordenação interativa; recebe sequência do overview | Seletor; `min-width: 1420px`; sem redimensionar/reordenar | Linha vazia usa `colSpan=14` e texto de carregamento ou vazio. Erro geral fora da tabela |
| **Termos de pesquisa (escolhida)** | Termo, Campanha/grupo, Palavra-chave, Cliques, Investimento, Conversões, CPA | Paginação local de 10; ordenação local clicável em todas as 7 colunas | Seletor; `min-width: 900px`; sem redimensionar/reordenar | Linha de carregamento/vazio quando não há termos. Erro geral fora da tabela |

Preferências: `ColumnVisibilityControl` deduz rótulo/índice das células de cabeçalho, cria chave a partir do rótulo normalizado e ocorrência, e aplica `display` às células via DOM/`MutationObserver`. O utilitário `feed-column-preferences` busca e salva preferências pela API do app, com credenciais, cache em memória, fila de salvamentos por vista e erro/retry na UI. Não é `localStorage`. O controle impede ocultar a última coluna e permite restaurar o padrão. Nenhuma tabela permite mover/redimensionar colunas ou persistir largura/ordem.

Busca e filtros: não há campo de busca geral nem filtro na tabela (o bloco “Termos de pesquisa” lista termos retornados pela API). Seleção e exportação também não aparecem. A consulta `fetchGoogleAdsOverview({ startDate, endDate })` e os modelos `GoogleAdsOverview` vêm de `@repo/utils/feed-ads`; essa camada faz o fetch autenticado ao endpoint de anúncios. Tipos do Google Ads, cálculos, formatação e apresentação de status/criativos devem continuar no app.

## Comparação com `DataGrid` existente no pacote

O `DataGrid` atual (`src/components/data-grid/*`) já oferece composição de raiz/cabeçalho/conteúdo, checkbox de seleção, loading/vazio, botões e filtros/busca associados à URL e paginação via `next/navigation`. O contexto tem tipo fixo de linha com `id`; a API não entrega tabela genérica com definição de colunas. Não há controle de visibilidade, ordenação genérica, redimensionamento ou persistência de colunas. Erro fica a cargo do consumidor.

Recomendação para o grid Google Ads: criar `Feed.Chart.List` separado, com tipos genéricos e estados/ações controlados por props, sem alterar nem quebrar a API `DataGrid`. Pode compartilhar primitivas visuais internas se isso não introduzir dependência de rota nem mudar o visual. Não incluir busca geral, filtros, seleção, exportação, ordem/largura de colunas ou outros recursos que não aparecem no grid Google Ads sem nova pergunta.

Esboço limitado ao formato escolhido, sem acrescentar busca, filtros, seleção, exportação ou ordenação/paginação de outros grids:

```tsx
<Feed.Chart.List.Root<Row>
  rows={rows}
  columns={columns}
  loading={loading}
  emptyMessage={emptyMessage}
  sort={sort}
  onSortChange={setSort}
  pagination={{ page, pageSize: 10, totalRows: rows.length }}
  onPageChange={setPage}
  columnVisibility={visibility}
  onColumnVisibilityChange={setVisibility}
  persistence={{ load, save }}
>
  <Feed.Chart.List.Table />
  <Feed.Chart.List.Pagination />
</Feed.Chart.List.Root>
```

Para a tabela escolhida, sort e paginação local de 10 linhas são parte do comportamento; a visibilidade é controlada/configurada com adaptador de persistência provido pelo app. O modo de dados observado é client-side, pois a seção recebe o overview completo. O erro segue como alerta da seção pai, fora da tabela. A tabela piloto é `/feed/ads`.

## Recursos observados no DataGrid e variações

- O pacote atual (`src/components/data-grid/*`) já tem seleção opcional, busca e filtros associados à URL, conteúdo vazio/loading e paginação; partes dependem de `next/navigation`.
- No monorepo há composição via DataGrid em várias listas, mas também tabelas nativas em páginas de auditoria, planilhas, analytics/anúncios e métricas. Algumas recebem paginação/consulta do servidor; outras exibem conjuntos locais ou previews.
- `ColumnVisibilityControl` mantém preferências associadas a `viewId` e ao utilitário do monorepo. Deve ser desacoplado em callbacks/adaptador antes de entrar no pacote.
- O inventário visual não confirmou um único componente com todos os recursos de ordenação, filtros, busca, seleção, visibilidade, ordenação e largura de colunas, persistência, exportação e estados. Isso precisa ser conferido por tela na migração do item 1.
- Há alterações preexistentes não relacionadas no working tree de `C:\oms\red-life-oms-v3`. O inventário foi somente leitura nesse repositório; qualquer migração ali deverá preservar essas alterações e será validada sobre o estado atual.

## Ordem de migração

1. `Feed.Chart.List` e validação dos recursos/variações em todas as telas de tabela.
2. Controle de visibilidade e preferências de colunas, dependente do item 1.
3. Primitivas genéricas de gráficos SVG.
4. `Feed.Card` — preservar o que já existe; nenhuma alteração planejada sem necessidade identificada.
5. Estrutura visual genérica para ranking de produtos, dependente do item 1.
6. `DateFilter` — manter a API existente.
7. Abas — reutilizar `Tabs` existente.
8. Carrossel de criativos.
9. Estados de loading/vazio/erro — reutilizar primitivas existentes.
10. Barra genérica de progresso; manter preview e validação no app.
11. Seções de página — manter composição já existente.
12. Primitivas usadas pelo tracking; manter componentes de domínio no app.

Status do item 1: o componente genérico foi criado e compilado no pacote; o arquivo piloto do app foi atualizado para usá-lo. A validação do app ficou bloqueada porque a instalação do tarball local foi rejeitada na aprovação da execução. O `package.json` do monorepo não recebeu referência local nem o pacote foi publicado. Os demais itens permanecem `pendente`.
