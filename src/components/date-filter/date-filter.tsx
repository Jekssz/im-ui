'use client';

import { createContext, useContext, useState, type FormEvent, type FormHTMLAttributes, type HTMLAttributes } from 'react';
import type { ComponentProps } from 'react';
import { cva } from 'class-variance-authority';
import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select';
import { cn } from '../../lib/utils';

const presetButtonVariants = cva(
  'h-9 rounded-none border px-3 text-xs font-medium transition-colors',
  {
    variants: {
      active: {
        true: 'border-primary bg-primary text-primary-foreground',
        false: 'border-border bg-background text-muted-foreground hover:border-muted-foreground',
      },
    },
  },
);

export type FeedDateFilterRange = { startDate: string; endDate: string };

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function getMonthRange(year: string, month: string, maxDate: string): FeedDateFilterRange {
  const monthNumber = Number(month);
  const monthValue = String(monthNumber).padStart(2, '0');
  const startDate = `${year}-${monthValue}-01`;
  const lastDay = new Date(Number(year), monthNumber, 0).getDate();
  const monthEnd = `${year}-${monthValue}-${String(lastDay).padStart(2, '0')}`;
  return { startDate, endDate: monthEnd > maxDate ? maxDate : monthEnd };
}

export type FeedDateFilterOption<Preset extends string> = {
  value: Preset;
  label: string;
};

export interface FeedDateFilterProps<Preset extends string> extends HTMLAttributes<HTMLDivElement> {
  ariaLabel: string;
  options: readonly FeedDateFilterOption<Preset>[];
  selectedPreset: Preset;
  customPreset: Preset;
  onPresetChange: (preset: Preset) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onApply: (range: FeedDateFilterRange) => void;
  maxDate: string;
  minYear?: number;
  disabled?: boolean;
}

interface FeedDateFilterContextValue {
  ariaLabel: string;
  options: readonly FeedDateFilterOption<string>[];
  selectedPreset: string;
  customPreset: string;
  onPresetChange: (preset: string) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onApply: (range: FeedDateFilterRange) => void;
  maxDate: string;
  disabled: boolean;
  selectedYear: string;
  selectedMonth: string;
  yearOptions: string[];
  availableMonths: Array<{ label: string; value: string }>;
  setYear: (year: string) => void;
  setMonth: (month: string) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  rangeError: string;
}

const FeedDateFilterContext = createContext<FeedDateFilterContextValue | null>(null);

function useFeedDateFilter() {
  const context = useContext(FeedDateFilterContext);
  if (!context) throw new Error('FeedDateFilter subcomponents must be rendered inside FeedDateFilter.Root.');
  return context;
}

function FeedDateFilterRoot<Preset extends string>({
  ariaLabel,
  options,
  selectedPreset,
  customPreset,
  onPresetChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
  maxDate,
  minYear = 2022,
  disabled = false,
  className = 'space-y-3',
  children,
  ...rootProps
}: FeedDateFilterProps<Preset>) {
  const [rangeError, setRangeError] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const currentYear = Number(maxDate.slice(0, 4));
  const yearOptions = Array.from(
    { length: Math.max(0, currentYear - minYear + 1) },
    (_, index) => String(currentYear - index),
  );
  const availableMonths = MONTHS
    .map((label, index) => ({ label, value: String(index + 1) }))
    .filter(({ value }) => `${selectedYear}-${value.padStart(2, '0')}-01` <= maxDate);

  function changePreset(value: string) {
    const option = options.find((item) => item.value === value);
    if (!option) return;
    setRangeError('');
    onPresetChange(option.value);
  }

  function setYear(year: string) {
    setSelectedYear(year);
    setSelectedMonth('');
    setRangeError('');
  }

  function setMonth(month: string) {
    setSelectedMonth(month);
    setRangeError('');
    const range = getMonthRange(selectedYear, month, maxDate);
    onStartDateChange(range.startDate);
    onEndDateChange(range.endDate);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!startDate || !endDate) {
      setRangeError('Informe as datas inicial e final.');
      return;
    }
    if (startDate > endDate) {
      setRangeError('A data inicial deve ser anterior ou igual à data final.');
      return;
    }
    setRangeError('');
    onApply({ startDate, endDate });
  }

  const contextValue: FeedDateFilterContextValue = {
    ariaLabel,
    options,
    selectedPreset,
    customPreset,
    onPresetChange: changePreset,
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
    onApply,
    maxDate,
    disabled,
    selectedYear,
    selectedMonth,
    yearOptions,
    availableMonths,
    setYear,
    setMonth,
    handleSubmit,
    rangeError,
  };

  return (
    <FeedDateFilterContext.Provider value={contextValue}>
      <div {...rootProps} className={cn('space-y-3', className)}>
        {children}
      </div>
    </FeedDateFilterContext.Provider>
  );
}

function FeedDateFilterToolbar({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn(className)} />;
}

export interface FeedDateFilterPresetsProps extends HTMLAttributes<HTMLDivElement> {
  buttonClassName?: string;
}

function FeedDateFilterPresets({ className, buttonClassName, ...props }: FeedDateFilterPresetsProps) {
  const { ariaLabel, options, selectedPreset, onPresetChange } = useFeedDateFilter();

  return (
    <div
      {...props}
      role="group"
      aria-label={ariaLabel}
      className={cn('flex flex-wrap gap-2', className)}
    >
      {options.map(({ value, label }) => (
        <Button
          key={value}
          type="button"
          variant="outline"
          aria-pressed={selectedPreset === value}
          onClick={() => onPresetChange(value)}
          className={cn(presetButtonVariants({ active: selectedPreset === value }), buttonClassName)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

function FeedDateFilterCustomRange({
  className,
  ...props
}: Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit'>) {
  const { selectedPreset, customPreset, handleSubmit } = useFeedDateFilter();
  if (selectedPreset !== customPreset) return null;

  return (
    <form
      {...props}
      onSubmit={handleSubmit}
      className={cn(
        'flex flex-col items-start gap-3 border border-border bg-background p-3 sm:flex-row sm:items-end',
        className,
      )}
    />
  );
}

export interface FeedDateFilterSelectFieldProps extends HTMLAttributes<HTMLLabelElement> {
  triggerClassName?: string;
}

function FeedDateFilterYearSelect({ className, triggerClassName, ...props }: FeedDateFilterSelectFieldProps) {
  const { disabled, selectedYear, yearOptions, setYear } = useFeedDateFilter();

  return (
    <label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
      Ano
      <Select value={selectedYear} disabled={disabled} onValueChange={setYear}>
        <SelectTrigger aria-label="Ano" className={cn('h-9 w-40 border-border bg-background text-sm text-foreground', triggerClassName)}>
          <SelectValue placeholder="Selecione o ano" />
        </SelectTrigger>
        <SelectContent className="max-h-[216px]">
          {yearOptions.map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>
    </label>
  );
}

function FeedDateFilterMonthSelect({ className, triggerClassName, ...props }: FeedDateFilterSelectFieldProps) {
  const { disabled, selectedYear, selectedMonth, availableMonths, setMonth } = useFeedDateFilter();

  return (
    <label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
      Mês
      <Select value={selectedMonth} disabled={disabled || !selectedYear} onValueChange={setMonth}>
        <SelectTrigger aria-label="Mês" className={cn('h-9 w-40 border-border bg-background text-sm text-foreground', triggerClassName)}>
          <SelectValue placeholder="Selecione o mês" />
        </SelectTrigger>
        <SelectContent className="max-h-[216px]">
          {availableMonths.map(({ label, value }) => (
            <SelectItem key={value} value={value}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}

type FeedDateFilterDateInputProps = Omit<
  ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange' | 'disabled' | 'max' | 'required'
>;

function FeedDateFilterStartDateInput({ className, ...props }: FeedDateFilterDateInputProps) {
  const { startDate, onStartDateChange, maxDate, disabled } = useFeedDateFilter();

  return (
    <label className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto">
      Data inicial
      <Input
        {...props}
        type="date"
        required
        value={startDate}
        max={maxDate}
        disabled={disabled}
        onChange={(event) => onStartDateChange(event.target.value)}
        className={cn('h-9 border border-border bg-background px-2 text-sm text-foreground', className)}
      />
    </label>
  );
}

function FeedDateFilterEndDateInput({ className, ...props }: FeedDateFilterDateInputProps) {
  const { endDate, onEndDateChange, maxDate, disabled } = useFeedDateFilter();

  return (
    <label className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto">
      Data final
      <Input
        {...props}
        type="date"
        required
        value={endDate}
        max={maxDate}
        disabled={disabled}
        onChange={(event) => onEndDateChange(event.target.value)}
        className={cn('h-9 border border-border bg-background px-2 text-sm text-foreground', className)}
      />
    </label>
  );
}

export interface FeedDateFilterApplyButtonProps extends Omit<ComponentProps<typeof Button>, 'type'> {}

function FeedDateFilterApplyButton({ children = 'Aplicar período', ...props }: FeedDateFilterApplyButtonProps) {
  return <Button {...props} type="submit">{children}</Button>;
}

function FeedDateFilterError({ children, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const { rangeError } = useFeedDateFilter();
  if (!rangeError) return null;

  return (
    <p {...props} role="alert" className={cn('text-xs text-destructive', className)}>
      {children ?? rangeError}
    </p>
  );
}

export const FeedDateFilter = {
  Root: FeedDateFilterRoot,
  Toolbar: FeedDateFilterToolbar,
  Presets: FeedDateFilterPresets,
  CustomRange: FeedDateFilterCustomRange,
  YearSelect: FeedDateFilterYearSelect,
  MonthSelect: FeedDateFilterMonthSelect,
  StartDateInput: FeedDateFilterStartDateInput,
  EndDateInput: FeedDateFilterEndDateInput,
  ApplyButton: FeedDateFilterApplyButton,
  Error: FeedDateFilterError,
};
