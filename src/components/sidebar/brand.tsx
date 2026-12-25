import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface SidebarBrandProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function SidebarBrand({ children, className, ...props }: SidebarBrandProps) {
  return <div {...props} className={cn('flex min-w-0 items-center gap-3', className)}>{children}</div>;
}
