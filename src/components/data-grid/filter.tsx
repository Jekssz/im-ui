'use client'

import type { ButtonHTMLAttributes, HTMLAttributes } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Filter as FilterIcon, X } from 'lucide-react'
import { Button } from '../primitives/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select'
import { cn } from '../../lib/utils'
import { useDataGrid } from './provider/data-grid-provider'

function updateQuery(pathname: string, currentParams: URLSearchParams, router: ReturnType<typeof useRouter>, updates: Record<string, string | null>) {
  Object.entries(updates).forEach(([key, value]) => value === null ? currentParams.delete(key) : currentParams.set(key, value))
  const query = currentParams.toString()
  router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
}

export interface GridFilterButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}
function GridFilterButton({ className, children, type = 'button', ...rest }: GridFilterButtonProps) {
  return <Button type={type} variant="outline" className={cn('gap-2', className)} {...rest}><FilterIcon className="size-4" />{children ?? 'Filtros'}</Button>
}

export interface GridFilterAppliedRootProps extends HTMLAttributes<HTMLDivElement> {
  ignore?: string[]
}

function GridFilterAppliedRoot({ className, children, ignore = [], ...rest }: GridFilterAppliedRootProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { removeAllItems, selectedItems } = useDataGrid()
  const preserved = new Set(['page', 'pageSize', ...ignore])
  const appliedKeys = [...searchParams.keys()].filter((key) => !preserved.has(key))
  const clearFilters = () => {
    const next = new URLSearchParams(searchParams.toString())
    appliedKeys.forEach((key) => next.delete(key))
    next.delete('page')
    const query = next.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
    removeAllItems()
  }

  return <div {...rest} className={cn('flex flex-wrap items-center gap-2', className)}>
    {selectedItems.length > 0 && <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground"><span>{selectedItems.length} selecionado(s)</span><Button type="button" variant="ghost" size="icon" aria-label="Limpar seleção" className="size-5" onClick={removeAllItems}><X className="size-3.5" /></Button></span>}
    {children}
    {(appliedKeys.length > 0 || selectedItems.length > 0) && <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>Limpar filtros</Button>}
  </div>
}

export interface GridFilterAppliedItemProps extends HTMLAttributes<HTMLDivElement> {
  name: string
  parameter: string
  options?: Record<string, string | number>
}

function GridFilterAppliedItem({ className, name, options, parameter, ...rest }: GridFilterAppliedItemProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const value = searchParams.get(parameter)
  if (!value) return null
  const label = value.split(',').map((item) => item.trim()).filter(Boolean).map((item) => (
    Object.entries(options ?? {}).find(([, optionValue]) => String(optionValue) === item)?.[0]
      ?? (options?.[item] !== undefined ? String(options[item]) : item)
  )).join(', ')
  const remove = () => updateQuery(pathname, new URLSearchParams(searchParams.toString()), router, { [parameter]: null, page: null })

  return <div {...rest} className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground', className)}><span>{name}: {label}</span><Button type="button" variant="ghost" size="icon" aria-label={`Remover filtro ${name}`} className="size-5" onClick={remove}><X className="size-3.5" /></Button></div>
}

export interface GridFilterSelectRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  name: string
  parameter: string
  options?: Record<string, string | number>
  defaultValue?: string | number | null
}

function GridFilterSelectRoot({ className, name, defaultValue, parameter, options, children, ...rest }: GridFilterSelectRootProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const value = searchParams.get(parameter)
  const onValueChange = (nextValue: string) => updateQuery(pathname, new URLSearchParams(searchParams.toString()), router, { [parameter]: nextValue || null, page: null })

  const optionItems = children ?? Object.entries(options ?? {}).map(([label, optionValue]) => <SelectItem key={String(optionValue)} value={String(optionValue)}>{label}</SelectItem>)
  const selectedLabel = value && options
    ? Object.entries(options).find(([, optionValue]) => String(optionValue) === value)?.[0] ?? options[value] ?? value
    : value
  return <div {...rest} className={cn('grid gap-1.5', className)}><label htmlFor={`grid-filter-${parameter}`} className="text-sm font-medium">{name}</label><Select value={value ?? undefined} onValueChange={onValueChange}><SelectTrigger id={`grid-filter-${parameter}`} aria-label={name}><SelectValue placeholder={defaultValue ? String(defaultValue) : 'Selecione'}>{selectedLabel}</SelectValue></SelectTrigger><SelectContent>{optionItems}</SelectContent></Select></div>
}

const GridFilter = {
  Button: GridFilterButton,
  Select: { Root: GridFilterSelectRoot, Option: SelectItem },
  Applied: { Root: GridFilterAppliedRoot, Item: GridFilterAppliedItem },
}

export { GridFilter }

