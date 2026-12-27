import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export interface PageStructureBackButtonProps {
  backHref: string;
  backLabel?: string;
}

export function PageStructureBackButton({
  backHref,
  backLabel = 'Voltar',
}: PageStructureBackButtonProps) {
  return (
    <div className="w-full">
      <Link href={backHref} className="mt-1 inline-flex h-10 items-center gap-2 text-xs font-medium text-primary hover:underline">
        <ArrowLeft aria-hidden="true" className="size-3" />
        {backLabel}
      </Link>
    </div>
  );
}