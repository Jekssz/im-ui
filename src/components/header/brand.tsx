import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface HeaderBrandProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  brand: ReactNode;
  title?: ReactNode;
}

export function HeaderBrand({ brand, title, className, ...props }: HeaderBrandProps) {
  return (
    <div {...props} className={cn('flex items-center gap-2 text-xs', className)}>
      <span className="hidden items-center gap-2 text-muted-foreground sm:flex">
        {brand}
        {title != null ? <span aria-hidden="true">/</span> : null}
        {title != null ? <span className="font-medium text-foreground">{title}</span> : null}
      </span>
      <span className="font-semibold text-foreground sm:hidden">{brand}</span>
    </div>
  );
}

