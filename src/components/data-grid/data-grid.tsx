'use client'

import type { ComponentProps, HTMLAttributes } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '../primitives/button'
import { cn } from '../../lib/utils'
import GridSearcher from './searcher'
import GridButton from './button'
import DataGridContent from './content'
import { DataGridProvider } from './provider/data-grid-provider'
import GridButtonLink from './link'
import { GridFilter } from './filter'
import { DateRangeFilter } from './date-range-filter'
import { FilterDialog, FilterField, FilterMultiSelect, FilterSearch } from './filter-dialog'

export interface PropsHeader extends HTMLAttributes<HTMLDivElement> {}

function GridHeader({ children, className, ...rest }: PropsHeader) {
  return <div {...rest} className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>{children}</div>
}

export interface Props extends HTMLAttributes<HTMLDivElement> {}
export interface PropsRoot extends Props { enableCheckbox?: boolean }

function GridRoot({ enableCheckbox = false, children, className, ...rest }: PropsRoot) {
  return <DataGridProvider enableCheckbox={enableCheckbox}><div {...rest} className={cn('w-full space-y-4 rounded-md bg-background p-4 sm:p-5', className)}>{children}</div></DataGridProvider>
}

export interface Props_ extends ComponentProps<typeof Button> { migrate?: boolean }
function GridRefreshButton({ className, migrate, ...rest }: Props_) {
  return <Button type="button" variant="outline" size="icon" aria-label="Atualizar dados" className={cn(migrate && 'border-primary text-primary hover:bg-primary/10', className)} {...rest}><RefreshCw className="size-4" /></Button>
}

const DataGridHeader = {
  Root: GridHeader,
  Searcher: GridSearcher,
  Button: GridButton,
  Link: GridButtonLink,
  RefreshButton: GridRefreshButton,
  Filter: {
    ...GridFilter,
    DateRange: DateRangeFilter,
    Dialog: FilterDialog,
    Field: FilterField,
    MultiSelect: FilterMultiSelect,
    Search: FilterSearch,
  },
}

export const DataGrid = {
  Root: GridRoot,
  Header: DataGridHeader,
  Content: DataGridContent,
}

