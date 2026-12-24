import type { ComponentProps } from 'react'
import { Button } from '../primitives/button'
import { cn } from '../../lib/utils'

export interface Props extends ComponentProps<typeof Button> { migrate?: boolean }

export default function GridButton({ className, migrate, ...rest }: Props) {
  return <Button type="button" className={cn(migrate && 'bg-primary text-primary-foreground hover:bg-primary/90', className)} {...rest} />
}

