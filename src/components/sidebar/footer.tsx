'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { useSidebar } from './sidebar-context';

export interface SidebarFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  compact?: boolean;
}

export function SidebarFooter({ children, className, compact, ...props }: SidebarFooterProps) {
  const { collapsed } = useSidebar();
  const isCompact = compact ?? collapsed;
  return (
    <div
      {...props}
      className={cn(
        'mt-auto border-t border-border',
        isCompact ? 'p-2' : 'p-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
