import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureSectionProps extends HTMLAttributes<HTMLElement> {
  name: string;
  children: ReactNode;
}

export function PageStructureSection({ children, className, name, ...props }: PageStructureSectionProps) {
  return (
    <section {...props} id={name} data-name={name} className={cn('mt-1.5 text-sm text-neutral-500', className)}>
      {children}
    </section>
  );
}
