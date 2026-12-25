import type { ComponentProps, ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../primitives/button';
import { cn } from '../../lib/utils';

export interface HeaderMenuButtonProps extends Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'> {
  label?: string;
  children?: ReactNode;
}

export function HeaderMenuButton({
  children,
  className,
  label = 'Abrir menu',
  ...props
}: HeaderMenuButtonProps) {
  return (
    <Button
      {...props}
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      className={cn('h-10 w-10 rounded-none text-muted-foreground hover:bg-accent lg:hidden', className)}
    >
      {children ?? <Menu aria-hidden="true" className="size-5" />}
    </Button>
  );
}

