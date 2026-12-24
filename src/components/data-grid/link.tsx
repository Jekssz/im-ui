import Link, { type LinkProps } from 'next/link'
import type { ReactNode } from 'react'
import { Button } from '../primitives/button'
import { cn } from '../../lib/utils'

export interface Props extends LinkProps {
  className?: string
  children?: ReactNode
  migrate?: boolean
}

export default function GridButtonLink({ className, migrate, ...rest }: Props) {
  return <Button asChild variant="default" className={cn(migrate && 'bg-primary text-primary-foreground hover:bg-primary/90', className)}><Link {...rest} /></Button>
}

