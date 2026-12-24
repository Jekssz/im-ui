'use client'

import type { ComponentProps, HTMLAttributes, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../primitives/dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu'
import { Input } from '../primitives/input'
import { cn } from '../../lib/utils'

export interface FilterDialogHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
}

function FilterDialogHeader({ className, eyebrow, title, description, ...props }: FilterDialogHeaderProps) {
  return (
    <DialogHeader className={cn('border-b border-border p-5 text-left sm:p-6', className)} {...props}>
      {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
      <DialogTitle className="text-lg tracking-tight">{title}</DialogTitle>
      {description && <DialogDescription>{description}</DialogDescription>}
    </DialogHeader>
  )
}

function FilterDialogContent({ className, ...props }: ComponentProps<typeof DialogContent>) {
  return (
    <DialogContent
      className={cn('max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto rounded-none border-border p-0', className)}
      {...props}
    />
  )
}

function FilterDialogBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('grid gap-4 p-5 sm:grid-cols-2 sm:p-6', className)} {...props} />
}

function FilterDialogFooter({ className, ...props }: ComponentProps<typeof DialogFooter>) {
  return <DialogFooter className={cn('border-t border-border p-5 sm:justify-between sm:p-6', className)} {...props} />
}

export interface FilterFieldProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  htmlFor?: string
  description?: ReactNode
}

function FilterField({ className, label, htmlFor, description, children, ...props }: FilterFieldProps) {
  return (
    <div className={cn('grid gap-1.5 text-xs font-semibold text-foreground', className)} {...props}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {description && <p className="text-[11px] font-normal text-muted-foreground">{description}</p>}
    </div>
  )
}

export interface FilterSearchProps extends Omit<ComponentProps<typeof Input>, 'id' | 'type' | 'value' | 'onChange'> {
  id: string
  label: string
  description?: ReactNode
  value: string
  onValueChange: (value: string) => void
  inputClassName?: string
}

function FilterSearch({ className, inputClassName, id, label, description, value, onValueChange, ...inputProps }: FilterSearchProps) {
  return (
    <FilterField
      htmlFor={id}
      label={label}
      description={description}
      className={cn('sm:col-span-2', className)}
    >
      <Input
        {...inputProps}
        id={id}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn('rounded-none border-border text-sm', inputClassName)}
      />
    </FilterField>
  )
}

export interface FilterMultiSelectProps {
  label: string
  options: Record<string, string>
  value: string[]
  onChange: (value: string[]) => void
  allLabel?: string
  className?: string
  triggerClassName?: string
  contentClassName?: string
}

function FilterMultiSelect({
  label,
  options,
  value,
  onChange,
  allLabel = 'Todos',
  className,
  triggerClassName,
  contentClassName,
}: FilterMultiSelectProps) {
  const selectedLabels = Object.entries(options)
    .filter(([, optionValue]) => value.includes(optionValue))
    .map(([optionLabel]) => optionLabel)
  const summary = selectedLabels.length === 0
    ? allLabel
    : selectedLabels.length <= 2
      ? selectedLabels.join(', ')
      : `${selectedLabels.length} selecionados`

  return (
    <div className={cn('grid gap-1.5', className)}>
      <span className="text-xs font-semibold text-foreground">{label}</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-label={label}
            className={cn('w-full justify-between rounded-none border-border text-sm font-normal', triggerClassName)}
          >
            <span className="truncate">{summary}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className={cn('max-h-64 w-[var(--radix-dropdown-menu-trigger-width)] rounded-none border-border', contentClassName)}
        >
          <DropdownMenuCheckboxItem
            checked={value.length === 0}
            onCheckedChange={() => onChange([])}
            onSelect={(event) => event.preventDefault()}
          >
            {allLabel}
          </DropdownMenuCheckboxItem>
          {Object.entries(options).map(([optionLabel, optionValue]) => (
            <DropdownMenuCheckboxItem
              key={optionValue}
              checked={value.includes(optionValue)}
              onCheckedChange={(checked) => onChange(
                checked
                  ? [...value.filter((item) => item !== optionValue), optionValue]
                  : value.filter((item) => item !== optionValue),
              )}
              onSelect={(event) => event.preventDefault()}
            >
              {optionLabel}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export const FilterDialog = {
  Root: Dialog,
  Content: FilterDialogContent,
  Header: FilterDialogHeader,
  Body: FilterDialogBody,
  Footer: FilterDialogFooter,
}

export { FilterField, FilterMultiSelect, FilterSearch }

