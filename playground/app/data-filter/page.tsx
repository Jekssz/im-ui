'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PageShell } from '@jekssz/im-ui/page-shell';
import { DateFilter, type DateFilterRange } from '@jekssz/im-ui/date-filter';

type Preset =
  | 'hoje' | 'ontem' | '7d' | '15d' | '30d'
  | 'mes' | 'mes-passado' | 'custom';

const OPTIONS: readonly { value: Preset; label: string }[] = [
  { value: 'hoje', label: 'Hoje' },
  { value: 'ontem', label: 'Ontem' },
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '15d', label: 'Últimos 15 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: 'mes', label: 'Mês atual' },
  { value: 'mes-passado', label: 'Mês passado' },
  { value: 'custom', label: 'Personalizado' },
];

// Usa a data local; toISOString() mudaria o dia à noite no Brasil
function toISO(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getRange(preset: Exclude<Preset, 'custom'>): DateFilterRange {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const range = (start: Date, end: Date = now) => ({
    startDate: toISO(start),
    endDate: toISO(end),
  });
  // "Últimos N dias" inclui hoje
  const daysAgo = (n: number) => new Date(y, m, d - n);

  switch (preset) {
    case 'hoje': return range(now);
    case 'ontem': return range(daysAgo(1), daysAgo(1));
    case '7d': return range(daysAgo(6));
    case '15d': return range(daysAgo(14));
    case '30d': return range(daysAgo(29));
    case 'mes': return range(new Date(y, m, 1));
    case 'mes-passado': return range(new Date(y, m - 1, 1), new Date(y, m, 0));
  }
}

export default function DataGridExample() {
  const [preset, setPreset] = useState<Preset>('mes');
  const [draft, setDraft] = useState(() => getRange('mes'));
  const [applied, setApplied] = useState(draft);

  function changePreset(next: Preset) {
    setPreset(next);
    if (next === 'custom') return; // espera o "Aplicar período"

    const range = getRange(next);
    setDraft(range);
    setApplied(range);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageShell
        title="Data Grid"
        actions={
          <Link href="/" className="rounded-md border px-3 py-2 text-sm">
            Voltar ao playground
          </Link>
        }
      >
        <DateFilter.Root
          ariaLabel="Período"
          options={OPTIONS}
          selectedPreset={preset}
          customPreset="custom"
          onPresetChange={changePreset}
          startDate={draft.startDate}
          endDate={draft.endDate}
          onStartDateChange={(startDate) => setDraft((r) => ({ ...r, startDate }))}
          onEndDateChange={(endDate) => setDraft((r) => ({ ...r, endDate }))}
          onApply={(range) => setApplied(range)}
          maxDate={toISO(new Date())}
        >
          <DateFilter.Presets />
          <DateFilter.CustomRange>
            <DateFilter.YearSelect />
            <DateFilter.MonthSelect />
            <DateFilter.StartDateInput />
            <DateFilter.EndDateInput />
            <DateFilter.ApplyButton />
          </DateFilter.CustomRange>
          <DateFilter.Error />
        </DateFilter.Root>

        <p className="mt-2 text-xs text-muted-foreground">
          Período: {applied.startDate} a {applied.endDate}
        </p>
      </PageShell>
    </div>
  );
}
