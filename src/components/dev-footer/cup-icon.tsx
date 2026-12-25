import type { ComponentProps } from 'react';
import { Coffee } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DevFooterCupIconProps extends Omit<ComponentProps<typeof Coffee>, 'size'> {
  label?: string;
  size?: number;
}

export function DevFooterCupIcon({ label = 'café', size = 15, className, ...props }: DevFooterCupIconProps) {
  return <Coffee {...props} size={size} role="img" aria-hidden={false} aria-label={label} className={cn('shrink-0 text-foreground', className)} />;
}
