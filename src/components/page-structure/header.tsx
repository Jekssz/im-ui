import type { HTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface PageStructureHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  backHref?: string;
  backLabel?: ReactNode;
  children?: ReactNode;
}

export function PageStructureHeader({
  children,
  className,
  title,
  description,
  backHref,
  backLabel = 'Voltar',
  ...props
}: PageStructureHeaderProps) {
  return (
    <div {...props} className={cn('flex w-full flex-wrap items-center justify-between gap-4 px-5 sm:px-8', className)}>
      {backHref ? (
        <div className="w-full">
          <Link href={backHref} className="mt-1 inline-flex h-10 items-center gap-2 text-xs font-medium text-primary hover:underline">
            <ArrowLeft aria-hidden="true" className="size-3" />
            {backLabel}
          </Link>
        </div>
      ) : null}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}
