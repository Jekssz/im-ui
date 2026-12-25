'use client';

import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import { UserRound, X } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../primitives/dialog';
import { Button } from '../primitives/button';
import { cn } from '../../lib/utils';

export interface HeaderAccountTriggerProps extends Omit<ComponentProps<typeof Button>, 'children' | 'aria-label' | 'name'> {
  name?: string | null;
  label?: string;
  children?: ReactNode;
}

function getInitials(name?: string | null) {
  return name?.trim().split(/\s+/u).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';
}

function AccountTrigger({ name, label, children, className, ...props }: HeaderAccountTriggerProps) {
  const accessibleLabel = label ?? (name ? `Abrir menu da conta de ${name}` : 'Abrir menu da conta');

  return (
    <DialogTrigger asChild>
      <Button
        {...props}
        type="button"
        variant="outline"
        size="icon"
        aria-label={accessibleLabel}
        className={cn('h-10 w-10 rounded-none border-primary bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90', className)}
      >
        {children ?? (name ? getInitials(name) : <UserRound aria-hidden="true" className="size-[18px]" />)}
      </Button>
    </DialogTrigger>
  );
}

export interface HeaderAccountContentProps extends ComponentProps<typeof DialogContent> {
  showCloseButton?: boolean;
}

function AccountContent({ className, showCloseButton: _showCloseButton, ...props }: HeaderAccountContentProps) {
  return (
    <DialogContent
      {...props}
      showCloseButton={false}
      className={cn(
        'inset-y-0 right-0 left-auto h-dvh max-w-sm translate-x-0 translate-y-0 gap-0 rounded-none border-y-0 border-r-0 p-0 sm:max-w-sm',
        className,
      )}
    />
  );
}

export interface HeaderAccountIdentityProps extends HTMLAttributes<HTMLDivElement> {
  name?: string | null;
  email?: string | null;
  fallbackName?: ReactNode;
}

function AccountIdentity({
  name,
  email,
  fallbackName = 'Conta pessoal',
  className,
  ...props
}: HeaderAccountIdentityProps) {
  return (
    <div {...props} className={cn('mb-5 border-b border-border pb-5', className)}>
      <p className="text-sm font-semibold text-foreground">{name || fallbackName}</p>
      {email ? <p className="mt-1 break-all text-sm text-muted-foreground">{email}</p> : null}
    </div>
  );
}

export interface HeaderAccountNavigationProps extends HTMLAttributes<HTMLElement> {
  label?: string;
}

function AccountNavigation({ label = 'Opções da conta', className, ...props }: HeaderAccountNavigationProps) {
  return <nav {...props} aria-label={label} className={cn('space-y-1', className)} />;
}

export interface HeaderAccountLinkProps extends ComponentProps<typeof Link> {}

function AccountLink({ className, ...props }: HeaderAccountLinkProps) {
  return (
    <DialogClose asChild>
      <Link
        {...props}
        className={cn('flex h-11 items-center px-3 text-sm font-medium text-foreground hover:bg-accent', className)}
      />
    </DialogClose>
  );
}

export const HeaderAccount = {
  Root: Dialog,
  Trigger: AccountTrigger,
  Content: AccountContent,
  Close: DialogClose,
  CloseButton: ({ className, ...props }: ComponentProps<typeof Button>) => (
    <DialogClose asChild>
      <Button
        {...props}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={props['aria-label'] ?? 'Fechar menu da conta'}
        className={cn('h-10 w-10 rounded-none shrink-0 text-muted-foreground hover:bg-accent', className)}
      >
        <X aria-hidden="true" className="size-[18px]" />
      </Button>
    </DialogClose>
  ),
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Body: ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div {...props} className={cn('p-4', className)} />
  ),
  Identity: AccountIdentity,
  Navigation: AccountNavigation,
  Link: AccountLink,
  Footer: ({ className, ...props }: ComponentProps<typeof DialogFooter>) => (
    <DialogFooter {...props} className={cn('flex-col border-t border-border p-4', className)} />
  ),
};


