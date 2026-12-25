'use client';

import type { ButtonHTMLAttributes, HTMLAttributes } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '../primitives/button';
import { cn } from '../../lib/utils';
import { useSidebar } from './sidebar-context';

export interface SidebarDesktopRootProps extends HTMLAttributes<HTMLElement> {
  label?: string;
}

function DesktopRoot({ label = 'Navegação principal', className, ...props }: SidebarDesktopRootProps) {
  const { collapsed } = useSidebar();
  return (
    <aside
      {...props}
      aria-label={label}
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col overflow-y-auto overflow-x-hidden border-r border-border bg-background transition-[width] duration-200 lg:flex',
        collapsed ? 'w-[72px]' : 'w-[248px]',
        className,
      )}
    />
  );
}

function DesktopHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { collapsed } = useSidebar();
  return (
    <div
      {...props}
      className={cn(
        'flex h-[76px] shrink-0 items-center border-b border-border',
        collapsed ? 'justify-center px-0' : 'px-7',
        className,
      )}
    />
  );
}

export interface SidebarCollapseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'children'> {
  expandLabel?: string;
  collapseLabel?: string;
}

function CollapseButton({
  className,
  expandLabel = 'Expandir menu',
  collapseLabel = 'Recolher menu',
  ...props
}: SidebarCollapseButtonProps) {
  const { collapsed, setCollapsed } = useSidebar();
  const label = collapsed ? expandLabel : collapseLabel;
  return (
    <Button
      {...props}
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setCollapsed(!collapsed)}
      className={cn(
        'h-10 w-10 rounded-none text-muted-foreground hover:text-foreground',
        collapsed ? '' : 'ml-auto -mr-3',
        className,
      )}
    >
      {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-[18px]" /> : <PanelLeftClose aria-hidden="true" className="size-[18px]" />}
    </Button>
  );
}

export const SidebarDesktop = {
  Root: DesktopRoot,
  Header: DesktopHeader,
  CollapseButton,
};

export type { SidebarCollapseButtonProps };
