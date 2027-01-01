'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../../lib/utils';
import { Button } from '../../primitives/button';
import { Checkbox } from '../../primitives/checkbox';
import { Label } from '../../primitives/label';

export type FeedChartListSortDirection = 'asc' | 'desc';

export interface FeedChartListSort {
  columnId: string;
  direction: FeedChartListSortDirection;
}

export interface FeedChartListColumn<Row> {
  id: string;
  label: string;
  align?: 'left' | 'right';
  compare?: (left: Row, right: Row) => number;
  renderCell: (row: Row) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface PreparedColumn {
  id: string;
  label: string;
  align: 'left' | 'right';
  sortable: boolean;
  headerClassName?: string;
  cellClassName?: string;
}

interface PreparedRow {
  id: string | number;
  cells: ReactNode[];
}

interface ListContextValue {
  columns: PreparedColumn[];
  visibleColumns: PreparedColumn[];
  rows: PreparedRow[];
  sort: FeedChartListSort | null;
  onSort: (columnId: string) => void;
  loading: boolean;
  loadingMessage: string;
  emptyMessage: string;
  page: number;
  pageCount: number;
  totalRows: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  hiddenColumnIds: readonly string[];
  onHiddenColumnIdsChange: (columnIds: string[]) => void;
  preferencesLoading: boolean;
  preferencesSaving: boolean;
  preferencesError: string;
  onRetryPreferences?: () => void;
}

const FeedChartListContext = createContext<ListContextValue | null>(null);

function useFeedChartList() {
  const context = useContext(FeedChartListContext);
  if (!context) throw new Error('Feed.Chart.List parts must be rendered inside Feed.Chart.List.Root.');
  return context;
}

export interface FeedChartListRootProps<Row> extends HTMLAttributes<HTMLDivElement> {
  rows: readonly Row[];
  columns: readonly FeedChartListColumn<Row>[];
  getRowId: (row: Row, index: number) => string | number;
  defaultSort?: FeedChartListSort | null;
  sort?: FeedChartListSort | null;
  onSortChange?: (sort: FeedChartListSort) => void;
  defaultPage?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  resetKey?: string | number;
  sortTieBreaker?: (left: Row, right: Row) => number;
  hiddenColumnIds?: readonly string[];
  onHiddenColumnIdsChange?: (columnIds: string[]) => void;
  preferencesLoading?: boolean;
  preferencesSaving?: boolean;
  preferencesError?: string;
  onRetryPreferences?: () => void;
  loading?: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
}

function FeedChartListRoot<Row>({
  rows,
  columns,
  getRowId,
  defaultSort = null,
  sort: controlledSort,
  onSortChange,
  defaultPage = 1,
  page: controlledPage,
  pageSize = 10,
  onPageChange,
  resetKey,
  sortTieBreaker,
  hiddenColumnIds = [],
  onHiddenColumnIdsChange,
  preferencesLoading = false,
  preferencesSaving = false,
  preferencesError = '',
  onRetryPreferences,
  loading = false,
  loadingMessage = 'Carregando…',
  emptyMessage = 'Nenhum resultado encontrado.',
  children,
  className,
  ...props
}: FeedChartListRootProps<Row>) {
  const [internalSort, setInternalSort] = useState<FeedChartListSort | null>(defaultSort);
  const [internalPage, setInternalPage] = useState(defaultPage);
  const sort = controlledSort === undefined ? internalSort : controlledSort;
  const page = controlledPage ?? internalPage;
  const safePageSize = Math.max(1, pageSize);

  const setSort = (nextSort: FeedChartListSort) => {
    if (controlledSort === undefined) setInternalSort(nextSort);
    onSortChange?.(nextSort);
    changePage(1);
  };

  const changePage = (nextPage: number) => {
    const safePage = Math.max(1, Math.min(nextPage, Math.max(1, Math.ceil(rows.length / safePageSize))));
    if (controlledPage === undefined) setInternalPage(safePage);
    onPageChange?.(safePage);
  };

  useEffect(() => {
    changePage(1);
    // A changed date range starts the local table at its first page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const sortedRows = useMemo(() => {
    if (!sort) return [...rows];
    const column = columns.find((candidate) => candidate.id === sort.columnId);
    if (!column?.compare) return [...rows];
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...rows].sort((left, right) => {
      const comparison = direction * column.compare!(left, right);
      return comparison || sortTieBreaker?.(left, right) || 0;
    });
  }, [columns, rows, sort, sortTieBreaker]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / safePageSize));
  const currentPage = Math.min(page, pageCount);
  const pageRows = sortedRows.slice((currentPage - 1) * safePageSize, currentPage * safePageSize);
  const visibleColumns = columns.filter((column) => !hiddenColumnIds.includes(column.id));

  const contextValue: ListContextValue = {
    columns: columns.map((column) => ({
      id: column.id,
      label: column.label,
      align: column.align ?? 'left',
      sortable: Boolean(column.compare),
      headerClassName: column.headerClassName,
      cellClassName: column.cellClassName,
    })),
    visibleColumns: visibleColumns.map((column) => ({
      id: column.id,
      label: column.label,
      align: column.align ?? 'left',
      sortable: Boolean(column.compare),
      headerClassName: column.headerClassName,
      cellClassName: column.cellClassName,
    })),
    rows: pageRows.map((row, index) => ({
      id: getRowId(row, (currentPage - 1) * safePageSize + index),
      cells: visibleColumns.map((column) => column.renderCell(row)),
    })),
    sort,
    onSort: (columnId) => {
      const direction = sort?.columnId === columnId && sort.direction === 'asc' ? 'desc' : 'asc';
      setSort({ columnId, direction });
    },
    loading,
    loadingMessage,
    emptyMessage,
    page: currentPage,
    pageCount,
    totalRows: sortedRows.length,
    pageSize: safePageSize,
    onPageChange: changePage,
    hiddenColumnIds,
    onHiddenColumnIdsChange: onHiddenColumnIdsChange ?? (() => undefined),
    preferencesLoading,
    preferencesSaving,
    preferencesError,
    onRetryPreferences,
  };

  return (
    <FeedChartListContext.Provider value={contextValue}>
      <div {...props} className={cn('min-w-0', className)}>
        {children}
      </div>
    </FeedChartListContext.Provider>
  );
}

export interface FeedChartListTableProps extends HTMLAttributes<HTMLDivElement> {
  tableClassName?: string;
  headerRowClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  sortButtonClassName?: string;
  activeSortIconClassName?: string;
  inactiveSortIconClassName?: string;
  emptyClassName?: string;
}

function FeedChartListTable({
  className,
  tableClassName,
  headerRowClassName,
  rowClassName,
  cellClassName,
  sortButtonClassName,
  activeSortIconClassName,
  inactiveSortIconClassName,
  emptyClassName,
  ...props
}: FeedChartListTableProps) {
  const { visibleColumns: columns, rows, sort, onSort, loading, loadingMessage, emptyMessage } = useFeedChartList();

  return (
    <div {...props} className={cn('overflow-x-auto', className)}>
      <table className={cn('w-full text-left', tableClassName)}>
        <thead>
          <tr className={cn('border-b border-border', headerRowClassName)}>
            {columns.map((column) => {
              const active = sort?.columnId === column.id;
              const direction = active ? sort.direction : null;
              const nextDirection = active && direction === 'asc' ? 'desc' : 'asc';
              const headerClassName = cn(
                'px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground',
                column.align === 'right' ? 'text-right' : 'text-left',
                column.headerClassName,
              );

              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={column.sortable ? (active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                  className={headerClassName}
                >
                  {column.sortable ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onSort(column.id)}
                      aria-label={`Ordenar por ${column.label} em ordem ${nextDirection === 'asc' ? 'crescente' : 'decrescente'}`}
                      className={cn(
                        'h-auto w-full justify-start rounded-none px-0 py-0 text-inherit hover:bg-transparent hover:text-foreground',
                        column.align === 'right' && 'justify-end',
                        sortButtonClassName,
                      )}
                    >
                      {column.label}
                      <span aria-hidden="true" className={cn(
                        active ? 'text-foreground' : 'text-muted-foreground',
                        active ? activeSortIconClassName : inactiveSortIconClassName,
                      )}>
                        {active ? (direction === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </Button>
                  ) : column.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={cn('border-b border-border last:border-0', rowClassName)}>
              {row.cells.map((cell, index) => {
                const column = columns[index];
                return (
                  <td
                    key={column.id}
                    className={cn(
                      'px-3 py-2.5 text-xs text-foreground',
                      column.align === 'right' && 'text-right',
                      cellClassName,
                      column.cellClassName,
                    )}
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={Math.max(columns.length, 1)} className={cn('px-3 py-8 text-center text-xs text-muted-foreground', emptyClassName)}>
                {loading ? loadingMessage : emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export interface FeedChartListPaginationProps extends HTMLAttributes<HTMLDivElement> {
  itemLabel?: string;
  ariaLabel?: string;
  pageLabel?: string;
  buttonClassName?: string;
  statusClassName?: string;
}

function FeedChartListPagination({
  itemLabel = 'itens',
  ariaLabel = 'Paginação',
  pageLabel = 'Página',
  buttonClassName,
  statusClassName,
  className,
  ...props
}: FeedChartListPaginationProps) {
  const { page, pageCount, pageSize, totalRows, onPageChange } = useFeedChartList();
  if (totalRows === 0) return null;

  const firstRow = (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, totalRows);

  return (
    <div {...props} className={cn('mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3', className)}>
      <p className={cn('text-xs text-muted-foreground', statusClassName)}>Exibindo {firstRow}–{lastRow} de {new Intl.NumberFormat('pt-BR').format(totalRows)} {itemLabel}</p>
      {pageCount > 1 && (
        <nav className="flex items-center gap-2" aria-label={ariaLabel}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Página anterior"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            className={cn('h-8 rounded-none border border-border px-3 text-xs font-medium text-muted-foreground shadow-none hover:border-muted-foreground hover:bg-transparent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40', buttonClassName)}
          >
            Anterior
          </Button>
          <span className="text-xs text-muted-foreground">{pageLabel} {page} de {pageCount}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Próxima página"
            disabled={page === pageCount}
            onClick={() => onPageChange(page + 1)}
            className={cn('h-8 rounded-none border border-border px-3 text-xs font-medium text-muted-foreground shadow-none hover:border-muted-foreground hover:bg-transparent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40', buttonClassName)}
          >
            Próxima
          </Button>
        </nav>
      )}
    </div>
  );
}

export interface FeedChartListColumnVisibilityProps extends HTMLAttributes<HTMLDetailsElement> {
  triggerClassName?: string;
  panelClassName?: string;
  headingClassName?: string;
  restoreClassName?: string;
  loadingClassName?: string;
  optionClassName?: string;
  checkboxClassName?: string;
  errorClassName?: string;
  retryClassName?: string;
}

function FeedChartListColumnVisibility({
  triggerClassName,
  panelClassName,
  headingClassName,
  restoreClassName,
  loadingClassName,
  optionClassName,
  checkboxClassName,
  errorClassName,
  retryClassName,
  className,
  ...props
}: FeedChartListColumnVisibilityProps) {
  const {
    columns,
    hiddenColumnIds,
    onHiddenColumnIdsChange,
    preferencesLoading,
    preferencesSaving,
    preferencesError,
    onRetryPreferences,
  } = useFeedChartList();
  const hiddenCount = columns.filter((column) => hiddenColumnIds.includes(column.id)).length;
  const visibleCount = columns.length - hiddenCount;

  const toggleColumn = (columnId: string, visible: boolean) => {
    const nextHiddenColumnIds = visible
      ? hiddenColumnIds.filter((id) => id !== columnId)
      : [...hiddenColumnIds, columnId];
    if (nextHiddenColumnIds.length >= columns.length) return;
    onHiddenColumnIdsChange(nextHiddenColumnIds);
  };

  return (
    <details {...props} className={cn('relative shrink-0', className)}>
      <summary
        aria-label="Escolher colunas visíveis"
        className={cn('cursor-pointer list-none border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground hover:border-muted-foreground', triggerClassName)}
      >
        Colunas{hiddenCount > 0 ? ` (${visibleCount}/${columns.length})` : ''}
      </summary>
      <div className={cn('absolute right-0 z-20 mt-2 max-h-80 w-64 overflow-y-auto border border-border bg-background p-3 shadow-lg', panelClassName)}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className={cn('text-xs font-semibold text-foreground', headingClassName)}>Colunas visíveis</p>
          {hiddenCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={preferencesLoading || preferencesSaving}
              onClick={() => onHiddenColumnIdsChange([])}
              className={cn('h-auto rounded-none px-0 py-0 text-[10px] font-medium text-destructive hover:bg-transparent hover:underline hover:text-destructive disabled:opacity-50', restoreClassName)}
            >
              Restaurar padrão
            </Button>
          )}
        </div>
        {preferencesLoading ? (
          <p className={cn('py-2 text-xs text-muted-foreground', loadingClassName)}>Carregando preferências…</p>
        ) : preferencesError && columns.length === 0 ? (
          <div className="space-y-2 py-2">
            <p role="alert" className={cn('text-xs text-destructive', errorClassName)}>{preferencesError}</p>
            {onRetryPreferences && (
              <Button type="button" variant="ghost" size="sm" onClick={onRetryPreferences} className={cn('h-auto rounded-none px-0 py-0 text-xs font-medium text-foreground underline hover:bg-transparent hover:text-foreground', retryClassName)}>
                Tentar novamente
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {columns.map((column) => {
              const checked = !hiddenColumnIds.includes(column.id);
              return (
                <Label key={column.id} className={cn('flex items-center gap-2 py-1 text-xs font-normal leading-normal text-foreground', optionClassName)}>
                  <Checkbox
                    checked={checked}
                    disabled={preferencesSaving || (checked && visibleCount === 1)}
                    onCheckedChange={(value) => toggleColumn(column.id, value === true)}
                    className={checkboxClassName}
                  />
                  <span>{column.label}</span>
                </Label>
              );
            })}
          </div>
        )}
        {preferencesError && columns.length > 0 && (
          <p role="alert" className={cn('mt-2 text-xs text-destructive', errorClassName)}>{preferencesError}</p>
        )}
      </div>
    </details>
  );
}

export const FeedChartList = {
  Root: FeedChartListRoot,
  Table: FeedChartListTable,
  Pagination: FeedChartListPagination,
  ColumnVisibility: FeedChartListColumnVisibility,
};
