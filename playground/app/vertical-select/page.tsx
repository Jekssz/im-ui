"use client";

import { useState } from "react";
import Link from "next/link";
import { PageShell } from "@jekssz/im-ui/page-shell";
import { SelectHorizontal } from "../../../dist/components/select-horizontal";


const periodos = [
  { value: "hoje", label: "Hoje" },
  { value: "ontem", label: "Ontem" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "15d", label: "Últimos 15 dias" },
  { value: "30d", label: "Últimos 30 dias" },
  { value: "mes", label: "Mês atual" },
  { value: "mes-passado", label: "Mês passado" },
  { value: "custom", label: "Personalizado" },
];

export default function DataGridExample() {
  const [periodo, setPeriodo] = useState("mes");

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
        <SelectHorizontal
          label="Período"
          options={periodos}
          value={periodo}
          onValueChange={setPeriodo}
        />
      </PageShell>
    </div>
  );
}