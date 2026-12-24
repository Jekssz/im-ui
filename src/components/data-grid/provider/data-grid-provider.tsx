'use client'

import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

export interface GridColumnProps {
  name: string
  id: string
  width?: string
  className?: string
}

export type GridRow = { id: string | number }
export interface SelectedItem { id: string }

export interface DataGridProps {
  enableCheckbox: boolean
  selectedItems: SelectedItem[]
  selectItem: (id: string | number) => void
  selectMultipleItems: (rows: readonly GridRow[]) => void
  removeMultipleItems: (rows: readonly GridRow[]) => void
  removeItem: (id: string | number) => void
  removeAllItems: () => void
}

const DataGridContext = createContext<DataGridProps | null>(null)

export interface DataGridProviderProps {
  children: ReactNode
  enableCheckbox?: boolean
}

export function DataGridProvider({ children, enableCheckbox = false }: DataGridProviderProps) {
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])

  const value = useMemo<DataGridProps>(() => {
    const selectItem = (id: string | number) => {
      const normalizedId = String(id)
      setSelectedItems((current) => current.some((item) => item.id === normalizedId)
        ? current
        : [...current, { id: normalizedId }])
    }

    const selectMultipleItems = (rows: readonly GridRow[]) => {
      setSelectedItems((current) => {
        const selected = new Set(current.map((item) => item.id))
        const additions = rows.map((row) => String(row.id)).filter((id) => !selected.has(id))
        return additions.length ? [...current, ...additions.map((id) => ({ id }))] : current
      })
    }

    const removeMultipleItems = (rows: readonly GridRow[]) => {
      const ids = new Set(rows.map((row) => String(row.id)))
      setSelectedItems((current) => current.filter((item) => !ids.has(item.id)))
    }

    const removeItem = (id: string | number) => {
      const normalizedId = String(id)
      setSelectedItems((current) => current.filter((item) => item.id !== normalizedId))
    }

    return {
      enableCheckbox,
      selectedItems,
      selectItem,
      selectMultipleItems,
      removeMultipleItems,
      removeItem,
      removeAllItems: () => setSelectedItems([]),
    }
  }, [enableCheckbox, selectedItems])

  return <DataGridContext.Provider value={value}>{children}</DataGridContext.Provider>
}

export function useDataGrid() {
  const context = useContext(DataGridContext)
  if (!context) throw new Error('DataGrid subcomponents must be rendered inside DataGrid.Root.')
  return context
}

