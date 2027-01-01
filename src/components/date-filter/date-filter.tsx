'use client';
import { createContext, useContext, useState, type FormEvent, type FormHTMLAttributes, type HTMLAttributes } from 'react';
import type { ComponentProps } from 'react';
import { cva } from 'class-variance-authority';
import { SelectHorizontal } from '../select-horizontal';
import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select';
import { cn } from '../../lib/utils';
import { Label } from '#components/primitives/label';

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

export interface DateFilterComparison<Preset extends string> {
  options: readonly DateFilterOption<Preset>[];
  preset: Preset;
  customPreset: Preset;
  onPresetChange: (preset: Preset) => void;
  onApply: (range: DateFilterRange) => void;
  initialRange?: DateFilterRange;
}

export interface DateFilterProps<
  Preset extends string,
  ComparisonPreset extends string = string,
> extends HTMLAttributes<HTMLDivElement> {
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
  comparison?: DateFilterComparison<ComparisonPreset>;
}

interface ComparisonContextValue {
  options: readonly DateFilterOption<string>[];
  preset: string;
  customPreset: string;
  changePreset: (value: string) => void;
  range: DateFilterRange;
  setDate: (field: keyof DateFilterRange, value: string) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  error: string;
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
  comparison: ComparisonContextValue | null;
}

const DateFilterContext = createContext<DateFilterContextValue | null>(null);

function useDateFilter() {
  const context = useContext(DateFilterContext);
  if (!context) throw new Error('DateFilter subcomponents must be rendered inside DateFilter.Root.');
  return context;
}

function useComparison() {
  const { comparison, disabled, maxDate } = useDateFilter();
  if (!comparison) throw new Error('Pass the `comparison` prop to DateFilter.Root.');
  return { ...comparison, disabled, maxDate };
}

function DateFilterRoot<Preset extends string, ComparisonPreset extends string = string>({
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
  comparison,
  className = 'space-y-3',
  children,
  ...rootProps
}: DateFilterProps<Preset, ComparisonPreset>) {
  const [rangeError, setRangeError] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [comparisonRange, setComparisonRange] = useState<DateFilterRange>(
    comparison?.initialRange ?? { startDate: '', endDate: '' },
  );
  const [comparisonError, setComparisonError] = useState('');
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

  const comparisonValue: ComparisonContextValue | null = comparison
    ? {
        options: comparison.options,
        preset: comparison.preset,
        customPreset: comparison.customPreset,
        range: comparisonRange,
        error: comparisonError,
        changePreset(value) {
          const option = comparison.options.find((item) => item.value === value);
          if (!option) return;
          setComparisonError('');
          comparison.onPresetChange(option.value);
        },
        setDate(field, value) {
          setComparisonRange((range) => ({ ...range, [field]: value }));
        },
        submit(event) {
          event.preventDefault();
          const { startDate, endDate } = comparisonRange;
          if (!startDate || !endDate) {
            setComparisonError('Informe as datas inicial e final do comparativo.');
            return;
          }
          if (startDate > endDate) {
            setComparisonError('A data inicial do comparativo deve ser anterior ou igual à data final.');
            return;
          }
          setComparisonError('');
          comparison.onApply(comparisonRange);
        },
      }
    : null;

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
    comparison: comparisonValue,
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
  return <div {...props} className={cn('flex flex-col items-stretch gap-2 sm:flex-row', className)} />;
}

export type DateFilterPresetsProps = HTMLAttributes<HTMLDivElement>;

function DateFilterPresets({ className, ...props }: DateFilterPresetsProps) {
  const { ariaLabel, options, selectedPreset, onPresetChange } = useDateFilter();

  return (
    <div {...props} className={cn('min-w-0', className)}>
      <SelectHorizontal
        label={ariaLabel}
        options={options}
        value={selectedPreset}
        onValueChange={onPresetChange}
      />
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
    <Label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
      Ano
      <Select value={selectedYear} disabled={disabled} onValueChange={setYear}>
        <SelectTrigger aria-label="Ano" className={cn('h-9 w-40 border-border bg-background text-sm text-foreground', triggerClassName)}>
          <SelectValue placeholder="Selecione o ano" />
        </SelectTrigger>
        <SelectContent className="max-h-54">
          {yearOptions.map((year) => <SelectItem key={year} value={year}>{year}</SelectItem>)}
        </SelectContent>
      </Select>
    </Label>
  );
}

function DateFilterMonthSelect({ className, triggerClassName, ...props }: DateFilterSelectFieldProps) {
  const { disabled, selectedYear, selectedMonth, availableMonths, setMonth } = useDateFilter();

  return (
    <Label {...props} className={cn('flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto', className)}>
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
    </Label>
  );
}

type DateFilterDateInputProps = Omit<
  ComponentProps<typeof Input>,
  'type' | 'value' | 'onChange' | 'disabled' | 'max' | 'required'
>;

function DateFilterStartDateInput({ className, ...props }: DateFilterDateInputProps) {
  const { startDate, onStartDateChange, maxDate, disabled } = useDateFilter();

  return (
    <Label className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto">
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
    </Label>
  );
}

function DateFilterEndDateInput({ className, ...props }: DateFilterDateInputProps) {
  const { endDate, onEndDateChange, maxDate, disabled } = useDateFilter();

  return (
    <Label className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto">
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
    </Label>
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

function DateFilterComparisonSelect({ className, triggerClassName, ...props }: DateFilterSelectFieldProps) {
  const { options, preset, changePreset, disabled } = useComparison();

  // É um <Label> para manter o mesmo tipo de props dos outros selects.
  return (
    <Label {...props} className={cn('flex shrink-0 w-fit', className)}>
      <Select value={preset} disabled={disabled} onValueChange={changePreset}>
        <SelectTrigger
          aria-label="Comparar com"
          className={cn('h-full! min-h-9 w-full rounded-none border-border bg-background text-xs font-medium text-muted-foreground', triggerClassName)}
        >
          <span className="shrink-0">Comparar com:</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem className="h-9 text-xs" key={value} value={value}>{label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Label>
  );
}

const COMPARISON_FIELDS = [
  ['startDate', 'Data inicial do comparativo'],
  ['endDate', 'Data final do comparativo'],
] as const;

function DateFilterComparisonRange({
  className,
  ...props
}: Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'>) {
  const { preset, customPreset, range, setDate, submit, error, disabled, maxDate } = useComparison();
  if (preset !== customPreset) return null;

  return (
    <form
      {...props}
      onSubmit={submit}
      className={cn(
        'flex flex-col items-start gap-3 border border-border bg-background p-3 sm:flex-row sm:items-end',
        className,
      )}
    >
      {COMPARISON_FIELDS.map(([field, label]) => (
        <Label key={field} className="flex w-full flex-col gap-1 text-xs text-muted-foreground sm:w-auto">
          {label}
          <Input
            type="date"
            required
            value={range[field]}
            max={maxDate}
            disabled={disabled}
            onChange={(event) => setDate(field, event.target.value)}
            className="h-9 border border-border bg-background px-2 text-sm text-foreground"
          />
        </Label>
      ))}
      <Button type="submit" disabled={disabled}>Aplicar comparativo</Button>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </form>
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
  ComparisonSelect: DateFilterComparisonSelect,
  ComparisonRange: DateFilterComparisonRange,
};