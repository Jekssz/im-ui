'use client';

import { createContext, useContext, type ComponentProps, type HTMLAttributes, type ReactNode, type MouseEvent } from 'react';
import Link from 'next/link';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';
import { useSidebar } from './sidebar-context';

interface SidebarNavigationContextValue {
  expanded: boolean;
  mobile: boolean;
}

const SidebarNavigationContext = createContext<SidebarNavigationContextValue | null>(null);

const navigationItemVariants = cva('flex h-11 items-center gap-3 font-medium transition-colors', {
  variants: {
    active: {
      true: 'bg-accent text-accent-foreground',
      false: 'text-foreground hover:bg-accent hover:text-accent-foreground',
    },
    iconOnly: {
      true: 'justify-center px-0',
      false: 'px-3',
    },
    mobile: {
      true: 'text-sm',
      false: '',
    },
  },
});

export interface SidebarNavigationProps extends HTMLAttributes<HTMLElement> {
  expanded?: boolean;
  mobile?: boolean;
  navigationLabel?: string;
}

function Navigation({
  children,
  className,
  expanded: expandedProp,
  mobile = false,
  navigationLabel = 'Navegação principal',
  'aria-label': ariaLabel,
  ...props
}: SidebarNavigationProps) {
  const { collapsed } = useSidebar();
  const expanded = expandedProp ?? (mobile || !collapsed);
  return (
    <SidebarNavigationContext.Provider value={{ expanded, mobile }}>
      <nav
        {...props}
        aria-label={ariaLabel ?? navigationLabel}
        className={cn('space-y-1', mobile ? '' : collapsed ? 'px-2 pt-7' : 'px-4 pt-7', className)}
      >
        {children}
      </nav>
    </SidebarNavigationContext.Provider>
  );
}

export interface SidebarGroupTitleProps extends HTMLAttributes<HTMLParagraphElement> {}

function GroupTitle({ className, ...props }: SidebarGroupTitleProps) {
  const navigation = useContext(SidebarNavigationContext);
  if (!navigation) throw new Error('Sidebar.GroupTitle must be rendered inside Sidebar.Navigation.');
  if (!navigation.expanded) return null;
  return <p {...props} className={cn('mb-3 px-3 pt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground', className)} />;
}

export interface SidebarItemProps extends Omit<ComponentProps<typeof Link>, 'children'> {
  icon: ReactNode;
  label: ReactNode;
  active?: boolean;
  title?: string;
}

function Item({ icon, label, active = false, title, className, onClick, ...props }: SidebarItemProps) {
  const navigation = useContext(SidebarNavigationContext);
  const { setMobileOpen } = useSidebar();
  if (!navigation) throw new Error('Sidebar.Item must be rendered inside Sidebar.Navigation.');

  const labelText = typeof label === 'string' ? label : title;
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (navigation.mobile && !event.defaultPrevented) setMobileOpen(false);
  }

  return (
    <Link
      {...props}
      aria-current={active ? 'page' : undefined}
      aria-label={!navigation.expanded ? labelText : undefined}
      title={title ?? (!navigation.expanded ? labelText : undefined)}
      onClick={handleClick}
      className={cn(navigationItemVariants({ active, iconOnly: !navigation.expanded, mobile: navigation.mobile }), className)}
    >
      <span className="flex shrink-0 items-center justify-center [&_svg]:size-[18px]">{icon}</span>
      {navigation.expanded ? <span className="min-w-0 truncate">{label}</span> : null}
    </Link>
  );
}

export const SidebarNavigation = {
  Root: Navigation,
  GroupTitle,
  Item,
};

export type { SidebarGroupTitleProps, SidebarItemProps, SidebarNavigationProps };
