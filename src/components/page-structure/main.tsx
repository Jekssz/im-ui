import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureMainProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function PageStructureMain({ children, className, ...props }: PageStructureMainProps) {
  return (
    <main {...props} className={cn('w-full px-5 py-8 sm:px-8 [&>section]:mb-4', className)}>
      {children}
    </main>
  );
}
