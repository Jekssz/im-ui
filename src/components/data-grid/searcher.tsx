'use client'

import { useEffect, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Button } from '../primitives/button'
import { Input } from '../primitives/input'
import { cn } from '../../lib/utils'

export interface Props extends Omit<ComponentProps<typeof Input>, 'onSubmit' | 'onChange' | 'value'> {
  parameter?: string
  submit?: boolean
  onChange?: ComponentProps<typeof Input>['onChange']
}

export default function GridSearcher({ className, onChange, submit = true, parameter = 'q', defaultValue, ...rest }: Props) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const query = searchParams.get(parameter) ?? ''
  const initialValue = typeof defaultValue === 'string' ? defaultValue : ''
  const [value, setValue] = useState(query || initialValue)

  useEffect(() => setValue(query || initialValue), [query, initialValue])

  function applySearch(nextValue: string) {
    const params = new URLSearchParams(searchParams.toString())
    const normalized = nextValue.trim()
    if (normalized) params.set(parameter, normalized)
    else params.delete(parameter)
    params.delete('page')
    const suffix = params.toString()
    router.push(suffix ? `${pathname}?${suffix}` : pathname, { scroll: false })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      applySearch(value)
    }
    rest.onKeyDown?.(event)
  }

  return <div className="flex w-full items-center gap-2">
    <div className="relative min-w-0 flex-1">
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        {...rest}
        value={value}
        onKeyDown={handleKeyDown}
        onChange={(event) => { setValue(event.target.value); onChange?.(event) }}
        className={cn('pl-9 pr-9', className)}
      />
      {value && <Button type="button" variant="ghost" size="icon" aria-label="Limpar busca" onClick={() => { setValue(''); applySearch('') }} className="absolute right-1 top-1/2 size-7 -translate-y-1/2"><X className="size-4" /></Button>}
    </div>
    {submit && <Button type="button" variant="secondary" onClick={() => applySearch(value)}><Search className="size-4" />Buscar</Button>}
  </div>
}

