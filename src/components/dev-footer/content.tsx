import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface DevFooterContentProps extends HTMLAttributes<HTMLParagraphElement> {}

export function DevFooterContent({ className, ...props }: DevFooterContentProps) {
  return (
    <p
      {...props}
      className={cn('flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] text-muted-foreground', className)}
    />
  );
}
