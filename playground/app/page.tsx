"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert } from "@jekssz/im-ui/alert";
import { Modal } from "@jekssz/im-ui/modal";
import { PageShell } from "@jekssz/im-ui/page-shell";
import { Download } from "lucide-react";
import { ExpandableButton } from "@jekssz/im-ui/expandable-button";
import { Tabs } from '@jekssz/im-ui/nav-tabs';


import { SearchField } from "@jekssz/im-ui/search-field";

const campos = [
  { value: "order", label: "Número do pedido", operator: "é" },
  { value: "cpf", label: "CPF do cliente", operator: "é", transform: (q: string) => q.replace(/\D/g, "") },
  { value: "name", label: "Nome do cliente", operator: "contém" },
  { value: "invoice", label: "Nota fiscal", operator: "é" },
];

export default function Home() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  return (
    <div data-theme={dark ? "dark" : "light"} className="min-h-screen bg-background text-foreground">
      <PageShell
        title="UI Core Playground"
        actions={<button className="rounded-md border px-3 py-2 text-sm" onClick={() => setDark(!dark)}>Tema {dark ? "claro" : "escuro"}</button>}
      >
        <div>
          <Tabs.Root defaultValue="export" className="mt-7">
            <div className="flex items-center gap-2 border-b border-neutral-200">
              <Tabs.List aria-label="Operações de dados">
                <Tabs.Trigger value="export">Exportar dados</Tabs.Trigger>
                <Tabs.Trigger value="import">Importar dados</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Previous />
              <Tabs.Next />
            </div>

            <Tabs.Content value="export">{/* bloco de exportação */}</Tabs.Content>
            <Tabs.Content value="import">{/* bloco de importação */}</Tabs.Content>
          </Tabs.Root>
        </div>

        <ExpandableButton icon={<Download />} content="hover" variant="outline">Exportar</ExpandableButton>
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Alert</h2>
            <Alert title="Tudo certo" variant="success">O pacote está carregado como dependência workspace.</Alert>
            <Alert title="Atenção" variant="destructive">Exemplo de alerta destrutivo.</Alert>
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Modal</h2>
            <button className="rounded-md bg-primary px-4 py-2 text-sm text-background" onClick={() => setOpen(true)}>Abrir modal</button>
            <Modal open={open} onOpenChange={setOpen} title="Modal de exemplo" description="Componente compartilhado do pacote im-ui.">
              <p className="text-sm text-muted-foreground">Conteúdo passado pelo consumidor via children.</p>
              <div className="flex justify-end"><button className="rounded-md border px-3 py-2 text-sm" onClick={() => setOpen(false)}>Fechar</button></div>
            </Modal>
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">PageShell</h2>
            <p className="text-sm text-muted-foreground">O layout desta página usa PageShell com title, actions e children.</p>
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Data Grid</h2>
            <Link href="/data-grid" className="inline-block rounded-md border px-3 py-2 text-sm">Abrir exemplo de Data Grid</Link>
          </section>
        </div>
        <SearchField
        options={campos}
        placeholder="Buscar pedidos"  
          onSearch={(result) => {
            // result: { field: "cpf", query: "12345678900" } ou null ao limpar
          }}
        />
        <SearchField
        options={campos}
        placeholder="Buscar pedidos"  
        collapsible
        onSearch={(result) => {
            // result: { field: "cpf", query: "12345678900" } ou null ao limpar
          }}
        />
        
      </PageShell>
    </div>
  );
}
