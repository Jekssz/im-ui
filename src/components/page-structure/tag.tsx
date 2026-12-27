import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureTagProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export function PageStructureTag({ children, className, ...props }: PageStructureTagProps) {
  return (
    <p {...props} className={cn('mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-secondary', className)}>
      {children}
    </p>
  );
}
