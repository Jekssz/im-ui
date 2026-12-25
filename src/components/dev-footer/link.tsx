import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface DevFooterLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

export function DevFooterLink({ className, target = '_blank', rel = 'noopener noreferrer', ...props }: DevFooterLinkProps) {
  return <a {...props} target={target} rel={rel} className={cn('inline-flex items-center', className)} />;
}
