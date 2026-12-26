'use client'

import { RiErrorWarningLine } from '@remixicon/react';
import { Tooltip, TooltipTrigger } from '../primitives/tooltips';
import { Skeleton } from '../primitives/skeleton';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    value: string | number;
    loading?: boolean;
    legend?: string;
    description?: string;
    comparisonValue?: string | number;
    changePercent?: number | null;
    changeLabel?: string;
    source?: string;
    tooltipContent?: string;
    error?: string;
    changeColor?: string;
}

function formatChangePercent(value: number | null) {
  if (value === null) return '—';
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value);
  return value > 0 ? `+${formatted}` : formatted;
}

export const Card: React.FC<CardProps>= ({ 
  title,
  value,
  loading,
  legend,
  description,
  comparisonValue,
  changePercent,
  changeLabel,
  source,
  tooltipContent,
  changeColor,
  error,
   ...props 
}) => {
  return (

    <div className={`relative rounded-xl border border-neutral-200 bg-white p-4 ${source ? 'pb-9' : ''}`} {...props}>
      <div className="flex justify-between items-center w-full">
        <h3 className="text-sm font-medium text-neutral-600">
          {title}
        </h3>


        {tooltipContent && (
            <TooltipTrigger>
              <RiErrorWarningLine className='w-4 h-4 text-neutral-400'/>
              <Tooltip>
                <p>{tooltipContent}</p>
              </Tooltip>
            </TooltipTrigger>
          )}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
        {loading
          ? <Skeleton aria-label={`Carregando ${title}`} className="h-7 w-32" />
          : <span className="text-2xl font-semibold tracking-tight text-neutral-900">{value}</span>}

        {!loading && changePercent !== undefined && (
          <span className={`text-xs font-semibold ${changeColor}`}>
            {changeLabel ?? formatChangePercent(changePercent)}
          </span>
        )}

        {!loading && legend && (
          <span className="ml-2 text-xs font-medium text-neutral-500">
            {legend}
          </span>
        )}
      </div>

      {!loading && comparisonValue !== undefined && (
        <p className="mt-1 text-xs text-neutral-400">
          vs. {comparisonValue}
        </p>
      )}

      {!loading && error && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {error}
        </p>
      )}

    {!loading && description && <>
      <p className="mt-2 text-xs text-neutral-500">
        {description}
      </p>
    </>}
      {source && (
        <span className="absolute bottom-3 right-4 text-[9px] font-medium uppercase tracking-wide text-neutral-400">
          {source}
        </span>
      )}
    </div>
  );
}
