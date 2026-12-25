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

export type DateFilterRange = { startDate: string; endDate: string };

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

function getMonthRange(year: string, month: string, maxDate: string): DateFilterRange {
  const monthNumber = Number(month);
  const monthValue = String(monthNumber).padStart(2, '0');
  const startDate = `${year}-${monthValue}-01`;
  const lastDay = new Date(Number(year), monthNumber, 0).getDate();
  const monthEnd = `${year}-${monthValue}-${String(lastDay).padStart(2, '0')}`;
  return { startDate, endDate: monthEnd > maxDate ? maxDate : monthEnd };
}

export type DateFilterOption<Preset extends string> = {
  value: Preset;
  label: string;
};

export interface DateFilterProps<Preset extends string> extends HTMLAttributes<HTMLDivElement> {
  ariaLabel: string;
  options: readonly DateFilterOption<Preset>[];
  selectedPreset: Preset;
  customPreset: Preset;
  onPresetChange: (preset: Preset) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onApply: (range: DateFilterRange) => void;
  maxDate: string;
  minYear?: number;
  disabled?: boolean;
}

interface DateFilterContextValue {
  ariaLabel: string;
  options: readonly DateFilterOption<string>[];
  selectedPreset: string;
  customPreset: string;
  onPresetChange: (preset: string) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onApply: (range: DateFilterRange) => void;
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

const DateFilterContext = createContext<DateFilterContextValue | null>(null);

function useDateFilter() {
  const context = useContext(DateFilterContext);
  if (!context) throw new Error('DateFilter subcomponents must be rendered inside DateFilter.Root.');
  return context;
}

function DateFilterRoot<Preset extends string>({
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
}: DateFilterProps<Preset>) {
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

  const contextValue: DateFilterContextValue = {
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
    <DateFilterContext.Provider value={contextValue}>
      <div {...rootProps} className={cn('space-y-3', className)}>
        {children}
      </div>
    </DateFilterContext.Provider>
  );
}

function DateFilterToolbar({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn(className)} />;
}

export interface DateFilterPresetsProps extends HTMLAttributes<HTMLDivElement> {
  buttonClassName?: string;
}

function DateFilterPresets({ className, buttonClassName, ...props }: DateFilterPresetsProps) {
  const { ariaLabel, options, selectedPreset, onPresetChange } = useDateFilter();

  return (
    <div
      {...props}
      role="group"
      aria-label={ariaLabel}
      className={cn('flex flex-wrap gap-2', className)}
    >
      {options.map(({ value, label }) => {
        const selected = selectedPreset === value;

        return (
          <Button
            key={value}
            type="button"
            variant={selected ? 'default' : 'outline'}
            aria-pressed={selected}
            onClick={() => onPresetChange(value)}
            className={cn(presetButtonVariants({ active: selected }), buttonClassName)}
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
}

function DateFilterCustomRange({
  className,
  ...props
}: Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit'>) {
  const { selectedPreset, customPreset, handleSubmit } = useDateFilter();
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

export interface DateFilterSelectFieldProps extends HTMLAttributes<HTMLLabelElement> {
  triggerClassName?: string;
}

function DateFilterYearSelect({ className, triggerClassName, ...props }: DateFilterSelectFieldProps) {
  const { disabled, selectedYear, yearOptions, setYear } = useDateFilter();

  return (
    <label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
      Ano
      <Select value={selectedYear} disabled={disabled} onValueChange={setYear}>
        <SelectTrigger aria-label="Ano" className={cn('h-9 w-40 border-border bg-background text-sm text-foreground', triggerClassName)}>
          <SelectValue placeholder="Selecione o ano" />
        </SelectTrigger>
        <SelectContent className="max-h-54">
          {yearOptions.map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>
    </label>
  );
}

function DateFilterMonthSelect({ className, triggerClassName, ...props }: DateFilterSelectFieldProps) {
  const { disabled, selectedYear, selectedMonth, availableMonths, setMonth } = useDateFilter();

  return (
    <label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
      Mês
      <Select value={selectedMonth} disabled={disabled || !selectedYear} onValueChange={setMonth}>
        <SelectTrigger aria-label="Mês" className={cn('h-9 w-40 border-border bg-background text-sm text-foreground', triggerClassName)}>
          <SelectValue placeholder="Selecione o mês" />
        </SelectTrigger>
        <SelectContent className="max-h-54">
          {availableMonths.map(({ label, value }) => (
            <SelectItem key={value} value={value}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}

type DateFilterDateInputProps = Omit<
  ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange' | 'disabled' | 'max' | 'required'
>;

function DateFilterStartDateInput({ className, ...props }: DateFilterDateInputProps) {
  const { startDate, onStartDateChange, maxDate, disabled } = useDateFilter();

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

function DateFilterEndDateInput({ className, ...props }: DateFilterDateInputProps) {
  const { endDate, onEndDateChange, maxDate, disabled } = useDateFilter();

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

export interface DateFilterApplyButtonProps extends Omit<ComponentProps<typeof Button>, 'type'> {}

function DateFilterApplyButton({ children = 'Aplicar período', ...props }: DateFilterApplyButtonProps) {
  return <Button {...props} type="submit">{children}</Button>;
}

function DateFilterError({ children, className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  const { rangeError } = useDateFilter();
  if (!rangeError) return null;

  return (
    <p {...props} role="alert" className={cn('text-xs text-destructive', className)}>
      {children ?? rangeError}
    </p>
  );
}

export const DateFilter = {
  Root: DateFilterRoot,
  Toolbar: DateFilterToolbar,
  Presets: DateFilterPresets,
  CustomRange: DateFilterCustomRange,
  YearSelect: DateFilterYearSelect,
  MonthSelect: DateFilterMonthSelect,
  StartDateInput: DateFilterStartDateInput,
  EndDateInput: DateFilterEndDateInput,
  ApplyButton: DateFilterApplyButton,
  Error: DateFilterError,
};
