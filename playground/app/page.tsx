"use client";

import { useState } from "react";
import { Alert } from "@jekssz/ui-core/alert";
import { Modal } from "@jekssz/ui-core/modal";
import { PageShell } from "@jekssz/ui-core/page-shell";

export default function Home() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  return (
    <div data-theme={dark ? "dark" : "light"} className="min-h-screen bg-background text-foreground">
      <PageShell
        title="UI Core Playground"
        actions={<button className="rounded-md border px-3 py-2 text-sm" onClick={() => setDark(!dark)}>Tema {dark ? "claro" : "escuro"}</button>}
      >
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Alert</h2>
            <Alert title="Tudo certo" variant="success">O pacote está carregado como dependência workspace.</Alert>
            <Alert title="Atenção" variant="destructive">Exemplo de alerta destrutivo.</Alert>
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">Modal</h2>
            <button className="rounded-md bg-primary px-4 py-2 text-sm text-background" onClick={() => setOpen(true)}>Abrir modal</button>
            <Modal open={open} onOpenChange={setOpen} title="Modal de exemplo" description="Componente compartilhado do pacote ui-core.">
              <p className="text-sm text-muted-foreground">Conteúdo passado pelo consumidor via children.</p>
              <div className="flex justify-end"><button className="rounded-md border px-3 py-2 text-sm" onClick={() => setOpen(false)}>Fechar</button></div>
            </Modal>
          </section>
          <section className="space-y-3">
            <h2 className="text-lg font-medium">PageShell</h2>
            <p className="text-sm text-muted-foreground">O layout desta página usa PageShell com title, actions e children.</p>
          </section>
        </div>
      </PageShell>
    </div>
  );
}
