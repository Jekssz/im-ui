import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export function PageStructureTitle({ children, className, ...props }: PageStructureTitleProps) {
  return (
    <h1 {...props} className={cn('text-[26px] text-black font-semibold tracking-tight sm:text-[32px]', className)}>
      {children}
    </h1>
  );
}
