'use client'

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ComponentProps, HTMLAttributes, MouseEventHandler, ReactNode } from 'react'
import Link, { type LinkProps } from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { LoaderCircle, MoreHorizontal } from 'lucide-react'
import { Button } from '../primitives/button'
import { Checkbox } from '../primitives/checkbox'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '../primitives/dropdown-menu'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../primitives/select'
import { cn } from '../../lib/utils'
import { useDataGrid } from './provider/data-grid-provider'
import type { GridRow } from './provider/data-grid-provider'

export interface GridContentBaseProps extends HTMLAttributes<HTMLElement> {}

export interface DataGridContentCheckboxProps extends Omit<ComponentProps<typeof Checkbox>, 'onCheckedChange'> {
  onCheckedChange?: (checked: boolean) => void
}

export function DataGridContentCheckbox({ className, onCheckedChange, ...props }: DataGridContentCheckboxProps) {
  return <Checkbox {...props} onCheckedChange={(checked) => onCheckedChange?.(checked === true)} className={cn('size-4', className)} />
}

function GridContent({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cn('w-full space-y-3', className)}>{children}</div>
}

function GridContentTable({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cn('w-full overflow-x-auto rounded-md border', className)}><table className="w-full caption-bottom text-sm">{children}</table></div>
}

function GridContentNull({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} role="status" className={cn('flex min-h-40 flex-col items-center justify-center gap-2 rounded-md border border-dashed px-6 py-10 text-center text-sm text-muted-foreground', className)}>{children}</div>
}

export interface GridContentLoadingProps extends HTMLAttributes<HTMLDivElement> { label?: string }
function GridContentLoading({ label = 'Carregando…', className, ...rest }: GridContentLoadingProps) {
  return <div {...rest} role="status" aria-live="polite" className={cn('flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground', className)}><LoaderCircle className="size-4 animate-spin" />{label}</div>
}

export interface GridContentHeaderRootProps extends HTMLAttributes<HTMLTableSectionElement> {
  data?: readonly GridRow[] | { data?: readonly GridRow[] }
  rows?: readonly GridRow[]
}

function isRowsEnvelope(
  value: GridContentHeaderRootProps['data'],
): value is { data?: readonly GridRow[] } {
  return typeof value === 'object' && value !== null && 'data' in value
}

function GridContentHeaderRoot({ children, className, data, rows: rowsProp, ...rest }: GridContentHeaderRootProps) {
  const { enableCheckbox, removeMultipleItems, selectMultipleItems, selectedItems } = useDataGrid()
  const rows = rowsProp ?? (isRowsEnvelope(data) ? data.data ?? [] : data ?? [])
  const selectedCount = rows.reduce((count, row) => count + Number(selectedItems.some((item) => item.id === String(row.id))), 0)
  const allSelected = rows.length > 0 && selectedCount === rows.length
  const partiallySelected = selectedCount > 0 && selectedCount < rows.length

  return <thead {...rest} className={cn('[&_tr]:border-b', className)}><tr className="hover:bg-muted/50">{enableCheckbox && <th scope="col" className="w-10 px-3"><DataGridContentCheckbox aria-label="Selecionar todos os registros desta página" checked={partiallySelected ? 'indeterminate' : allSelected} disabled={rows.length === 0} onCheckedChange={(checked) => checked ? selectMultipleItems(rows) : removeMultipleItems(rows)} /></th>}{children}</tr></thead>
}

function GridContentHeaderColumn({ children, className, ...rest }: HTMLAttributes<HTMLTableCellElement>) {
  return <th {...rest} scope="col" className={cn('h-10 px-3 text-left align-middle text-xs font-medium text-muted-foreground', className)}>{children}</th>
}

const GridContentHeader = { Root: GridContentHeaderRoot, Column: GridContentHeaderColumn }

export interface GridContentItemRootProps extends Omit<HTMLAttributes<HTMLTableRowElement>, 'id'> {
  id: string | number
  checked?: boolean
  onDoubleClick?: MouseEventHandler<HTMLTableRowElement>
}

function GridContentItemRoot({ children, id, checked, className, ...rest }: GridContentItemRootProps) {
  const { enableCheckbox, selectItem, removeItem, selectedItems } = useDataGrid()
  const selected = checked ?? selectedItems.some((item) => item.id === String(id))
  return <tr {...rest} id={String(id)} data-value={id} data-state={selected ? 'selected' : undefined} aria-selected={selected || undefined} className={cn('border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted', className)}>
    {enableCheckbox && <td className="w-10 px-3"><DataGridContentCheckbox aria-label={`Selecionar registro ${id}`} checked={selected} onCheckedChange={(value) => value ? selectItem(id) : removeItem(id)} /></td>}
    {children}
  </tr>
}

export function GridContentItemColumn({ children, className, ...rest }: HTMLAttributes<HTMLTableCellElement>) {
  return <td {...rest} className={cn('px-3 py-3 align-middle', className)}>{children}</td>
}

export interface GridContentMenuActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  dataValue: string | number
  label?: string
}

export function GridContentMenuActionButton({ dataValue, label = 'Ações', className, type = 'button', ...rest }: GridContentMenuActionButtonProps) {
  return <Button type={type} variant="ghost" size="icon" aria-label={label} data-value={String(dataValue)} className={className} {...rest} />
}

export interface GridContentMenuActionMoreRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> { id?: string | number }
function GridContentMenuActionMoreRoot({ children, id, className, ...rest }: GridContentMenuActionMoreRootProps) {
  return <div {...rest} id={id === undefined ? undefined : String(id)} className={cn('flex items-center justify-end', className)}><DropdownMenu><DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label="Abrir ações"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{children}</DropdownMenuContent></DropdownMenu></div>
}

export interface GridContentMenuActionMoreItemLinkProps extends LinkProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {}
function GridContentMenuActionMoreItemLink({ className, ...rest }: GridContentMenuActionMoreItemLinkProps) {
  return <DropdownMenuItem asChild><Link className={cn('flex w-full items-center gap-2', className)} {...rest} /></DropdownMenuItem>
}

export interface GridContentMenuActionMoreItemButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { dataValue?: string | number }
function GridContentMenuActionMoreItemButton({ dataValue, type = 'button', className, ...rest }: GridContentMenuActionMoreItemButtonProps) {
  return <DropdownMenuItem asChild><button type={type} data-value={dataValue === undefined ? undefined : String(dataValue)} className={cn('flex w-full items-center gap-2', className)} {...rest} /></DropdownMenuItem>
}

const GridContentMenuActionMore = {
  Root: GridContentMenuActionMoreRoot,
  Group: DropdownMenuGroup,
  Separator: DropdownMenuSeparator,
  Item: DropdownMenuItem,
  Button: GridContentMenuActionMoreItemButton,
  Link: GridContentMenuActionMoreItemLink,
}

const GridContentItem = {
  Root: GridContentItemRoot,
  Column: GridContentItemColumn,
  Action: { Root: ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => <div {...props} className={cn('flex h-full items-center justify-end', className)} />, Button: GridContentMenuActionButton, More: GridContentMenuActionMore },
}

function setQueryParams(router: ReturnType<typeof useRouter>, pathname: string, current: URLSearchParams, updates: Record<string, string | null>) {
  Object.entries(updates).forEach(([key, value]) => value === null ? current.delete(key) : current.set(key, value))
  const query = current.toString()
  router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
}

function GridContentFooterRoot({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>{children}</div>
}

export interface TotalResultsProps { totalResults: number; pageSize?: number }
function GridContentFooterTotalResults({ totalResults, pageSize = 10 }: TotalResultsProps) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const setSize = (value: string) => setQueryParams(router, pathname, new URLSearchParams(searchParams.toString()), { page: null, pageSize: value })
  const sizes = [...new Set([10, 25, 50, 100, pageSize])].sort((left, right) => left - right)

  return <div className="flex items-center gap-2 text-xs text-muted-foreground"><span>{totalResults.toLocaleString()} registros</span><Select value={String(pageSize)} onValueChange={setSize}><SelectTrigger aria-label="Registros por página" className="h-8 w-[82px]"><SelectValue /></SelectTrigger><SelectContent>{sizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}</SelectContent></Select></div>
}

export interface GridContentFooterPaginationProps extends HTMLAttributes<HTMLDivElement> {
  totalResults: number
  totalPages: number
  currentPage: number
  pageSize: number
}

export interface NumberPageLinkProps extends ButtonHTMLAttributes<HTMLButtonElement> { children: ReactNode; value: string | number }

function GridContentFooterPagination({ totalPages, totalResults, currentPage, pageSize, className, ...rest }: GridContentFooterPaginationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const safeTotalPages = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages)
  const setPage = (page: number) => setQueryParams(router, pathname, new URLSearchParams(searchParams.toString()), { page: page === 1 ? null : String(page) })
  const pageNumbers = [...new Set([1, safePage - 1, safePage, safePage + 1, safeTotalPages].filter((page) => page >= 1 && page <= safeTotalPages))].sort((a, b) => a - b)
  const pageItems: Array<number | 'ellipsis'> = []
  pageNumbers.forEach((page, index) => {
    const previousPage = pageNumbers[index - 1]
    if (previousPage !== undefined && page - previousPage > 1) pageItems.push('ellipsis')
    pageItems.push(page)
  })

  return <div {...rest} className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
    <GridContentFooterTotalResults totalResults={totalResults} pageSize={pageSize} />
    <nav aria-label="Paginação" className="flex items-center gap-1">
      <Button type="button" variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>Anterior</Button>
      {pageItems.map((item, index) => item === 'ellipsis'
        ? <span key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-muted-foreground">…</span>
        : <Button key={item} type="button" variant={item === safePage ? 'default' : 'outline'} size="icon" aria-current={item === safePage ? 'page' : undefined} aria-label={`Página ${item}`} onClick={() => setPage(item)} className="size-8">{item}</Button>)}
      <Button type="button" variant="outline" size="sm" disabled={safePage >= safeTotalPages} onClick={() => setPage(safePage + 1)}>Próxima</Button>
    </nav>
  </div>
}

const GridContentFooter = { Root: GridContentFooterRoot, Pagination: GridContentFooterPagination }

const DataGridContent = {
  Root: GridContent,
  Table: GridContentTable,
  Header: GridContentHeader,
  Footer: GridContentFooter,
  Item: GridContentItem,
  Null: GridContentNull,
  Loading: GridContentLoading,
}

export default DataGridContent

