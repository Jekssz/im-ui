import Image from 'next/image';
import type { ComponentProps } from 'react';
import logoDataUri from './logo-data';
import { cn } from '../../lib/utils';

export interface ImpulsLabLogoProps extends Omit<ComponentProps<typeof Image>, 'src' | 'alt'> {
  alt?: string;
}

export function ImpulsLabLogo({ alt = 'Impuls Lab', className, width = 52, height = 18, ...props }: ImpulsLabLogoProps) {
  return <Image {...props} src={logoDataUri} alt={alt} width={width} height={height} unoptimized className={cn('h-4 w-auto', className)} />;
}
