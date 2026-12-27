import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface PageStructureTextProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export function PageStructureText({ children, className, ...props }: PageStructureTextProps) {
  return (
    <p {...props} className={cn('mt-1.5 text-sm text-neutral-500', className)}>
      {children}
    </p>
  );
}
