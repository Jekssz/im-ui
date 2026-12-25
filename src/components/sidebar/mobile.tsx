'use client';

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '../primitives/button';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '../primitives/dialog';
import { cn } from '../../lib/utils';
import { useSidebar } from './sidebar-context';

export interface SidebarMobileRootProps {
  children: ReactNode;
  label?: string;
  className?: string;
}

function MobileRoot({ children, label = 'Navegação principal', className }: SidebarMobileRootProps) {
  const { mobileOpen, setMobileOpen } = useSidebar();
  return (
    <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'inset-y-0 left-0 h-dvh w-[280px] max-w-[calc(100%-2rem)] translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-none border-y-0 border-l-0 p-5 sm:max-w-[280px]',
          className,
        )}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function MobileHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('mb-8 flex items-center justify-between gap-3', className)} />;
}

export interface SidebarMobileCloseButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick' | 'type' | 'aria-label'> {
  label?: string;
}

export interface SidebarMobileTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick' | 'type' | 'aria-label'> {
  label?: string;
  children?: ReactNode;
}

function MobileTrigger({ children, className, label = 'Abrir menu', ...props }: SidebarMobileTriggerProps) {
  const { setMobileOpen } = useSidebar();
  return (
    <Button
      {...props}
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={() => setMobileOpen(true)}
      className={cn('h-10 w-10 rounded-none text-muted-foreground hover:bg-accent lg:hidden', className)}
    >
      {children ?? <Menu aria-hidden="true" className="size-5" />}
    </Button>
  );
}

function MobileCloseButton({ className, label = 'Fechar menu', ...props }: SidebarMobileCloseButtonProps) {
  return (
    <DialogClose asChild>
      <Button
        {...props}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={label}
        className={cn('h-10 w-10 shrink-0 rounded-none text-muted-foreground hover:bg-accent', className)}
      >
        <X aria-hidden="true" className="size-5" />
      </Button>
    </DialogClose>
  );
}

export const SidebarMobile = {
  Root: MobileRoot,
  Trigger: MobileTrigger,
  Header: MobileHeader,
  CloseButton: MobileCloseButton,
};

export type { SidebarMobileCloseButtonProps, SidebarMobileTriggerProps };
