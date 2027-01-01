'use client'

import { useState, type HTMLAttributes } from 'react'
import { Input } from '../primitives/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select'
import { cn } from '../../lib/utils'
import { Label } from '#components/primitives/label'

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | 'last7days'
  | 'last15days'
  | 'last30days'
  | 'thisMonth'
  | 'lastMonth'
  | 'custom'

export interface DateRange {
  startDate: string
  endDate: string
}

export interface DateRangeFilterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  startDate: string
  endDate: string
  onChange: (range: DateRange) => void
}

const PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: 'last7days', label: 'Últimos 7 dias' },
  { value: 'last15days', label: 'Últimos 15 dias' },
  { value: 'last30days', label: 'Últimos 30 dias' },
  { value: 'thisMonth', label: 'Mês atual' },
  { value: 'lastMonth', label: 'Mês passado' },
  { value: 'custom', label: 'Personalizado' },
]

function formatDateInput(value: Date) {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPresetRange(preset: Exclude<DateRangePreset, 'custom'>): DateRange {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(today)
  const start = new Date(today)

  switch (preset) {
    case 'yesterday':
      start.setDate(start.getDate() - 1)
      end.setDate(end.getDate() - 1)
      break
    case 'last7days':
      start.setDate(start.getDate() - 6)
      break
    case 'last15days':
      start.setDate(start.getDate() - 14)
      break
    case 'last30days':
      start.setDate(start.getDate() - 29)
      break
    case 'thisMonth':
      start.setDate(1)
      break
    case 'lastMonth':
      start.setDate(1)
      start.setMonth(start.getMonth() - 1)
      end.setDate(0)
      break
    case 'today':
      break
  }

  return { startDate: formatDateInput(start), endDate: formatDateInput(end) }
}

function findPreset(startDate: string, endDate: string): DateRangePreset {
  const match = PRESETS.find(({ value }) => {
    if (value === 'custom') return false
    const range = getPresetRange(value)
    return range.startDate === startDate && range.endDate === endDate
  })
  return match?.value ?? 'custom'
}

export function DateRangeFilter({ className, startDate, endDate, onChange, ...props }: DateRangeFilterProps) {
  const [activePreset, setActivePreset] = useState(() => findPreset(startDate, endDate))

  function applyPreset(preset: DateRangePreset) {
    setActivePreset(preset)
    if (preset !== 'custom') onChange(getPresetRange(preset))
  }

  return (
    <div {...props} className={cn('grid gap-3 sm:col-span-2', className)}>
      <div className="grid gap-1.5 text-xs font-semibold text-foreground">
        <Label htmlFor="data-grid-date-preset">Período</Label>
        <Select
          value={activePreset}
          onValueChange={(value) => {
            const preset = PRESETS.find((item) => item.value === value)?.value
            if (preset) applyPreset(preset)
          }}
        >
          <SelectTrigger id="data-grid-date-preset" className="w-full rounded-none border-border text-sm font-normal">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRESETS.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {activePreset === 'custom' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Label htmlFor="data-grid-date-start" className="grid gap-1.5 text-[11px] font-medium text-muted-foreground">
            Data inicial
            <Input
              id="data-grid-date-start"
              type="date"
              max={endDate || undefined}
              value={startDate}
              onChange={(event) => onChange({ startDate: event.target.value, endDate })}
              className="rounded-none border-border text-sm"
            />
          </Label>
          <Label htmlFor="data-grid-date-end" className="grid gap-1.5 text-[11px] font-medium text-muted-foreground">
            Data final
            <Input
              id="data-grid-date-end"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => onChange({ startDate, endDate: event.target.value })}
              className="rounded-none border-border text-sm"
            />
          </Label>
        </div>
      )}
    </div>
  )
}

