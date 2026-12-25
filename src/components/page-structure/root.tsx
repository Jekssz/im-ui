import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureRootProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function PageStructureRoot({ children, className, ...props }: PageStructureRootProps) {
  return (
    <div {...props} className={cn('mx-auto w-full max-w-screen-2xl', className)}>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">{children}</div>
    </div>
  );
}
