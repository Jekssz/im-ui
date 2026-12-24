"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DataGrid } from "@jekssz/im-ui/data-grid/data-grid";
import { PageShell } from "@jekssz/im-ui/page-shell";

const records = [
  { id: 1, name: "Ana Oliveira", email: "ana@example.com", role: "Administradora", status: "ativo" },
  { id: 2, name: "Bruno Costa", email: "bruno@example.com", role: "Editor", status: "ativo" },
  { id: 3, name: "Camila Santos", email: "camila@example.com", role: "Analista", status: "inativo" },
  { id: 4, name: "Daniel Lima", email: "daniel@example.com", role: "Editor", status: "ativo" },
  { id: 5, name: "Eduarda Alves", email: "eduarda@example.com", role: "Analista", status: "ativo" },
  { id: 6, name: "Felipe Rocha", email: "felipe@example.com", role: "Editor", status: "inativo" },
  { id: 7, name: "Gabriela Souza", email: "gabriela@example.com", role: "Analista", status: "ativo" },
  { id: 8, name: "Henrique Martins", email: "henrique@example.com", role: "Editor", status: "ativo" },
  { id: 9, name: "Isabela Ferreira", email: "isabela@example.com", role: "Analista", status: "inativo" },
  { id: 10, name: "João Pereira", email: "joao@example.com", role: "Editor", status: "ativo" },
  { id: 11, name: "Larissa Almeida", email: "larissa@example.com", role: "Analista", status: "ativo" },
  { id: 12, name: "Marcos Ribeiro", email: "marcos@example.com", role: "Editor", status: "inativo" },
];

const statusOptions = { Ativo: "ativo", Inativo: "inativo" };

export default function DataGridPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Carregando exemplo...</p>}>
      <DataGridExample />
    </Suspense>
  );
}

function DataGridExample() {
  const params = useSearchParams();
  const query = (params.get("q") ?? "").trim().toLocaleLowerCase("pt-BR");
  const status = params.get("status") ?? "";
  const filtered = records.filter((record) =>
    (!status || record.status === status) &&
    [record.name, record.email, record.role].some((value) => value.toLocaleLowerCase("pt-BR").includes(query))
  );
  const requestedSize = Number(params.get("pageSize"));
  const pageSize = [10, 25, 50, 100].includes(requestedSize) ? requestedSize : 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requestedPage = Number(params.get("page"));
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.min(Math.max(1, requestedPage), totalPages) : 1;
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageShell
        title="Data Grid"
        actions={<Link href="/" className="rounded-md border px-3 py-2 text-sm">Voltar ao playground</Link>}
      >
        <p className="mb-4 text-sm text-muted-foreground">Exemplo com dados fictícios, busca, filtro, seleção e paginação.</p>
        <DataGrid.Root enableCheckbox>
          <DataGrid.Header.Root>
            <DataGrid.Header.Searcher aria-label="Buscar registros" placeholder="Buscar por nome, e-mail ou função" />
            <DataGrid.Header.Filter.Select.Root name="Status" parameter="status" options={statusOptions} />
          </DataGrid.Header.Root>
          <DataGrid.Header.Filter.Applied.Root>
            <DataGrid.Header.Filter.Applied.Item name="Busca" parameter="q" />
            <DataGrid.Header.Filter.Applied.Item name="Status" parameter="status" options={statusOptions} />
          </DataGrid.Header.Filter.Applied.Root>
          <DataGrid.Content.Root>
            {rows.length === 0 ? (
              <DataGrid.Content.Null>Nenhum registro encontrado.</DataGrid.Content.Null>
            ) : (
              <DataGrid.Content.Table>
                <DataGrid.Content.Header.Root rows={rows}>
                  <DataGrid.Content.Header.Column>Nome</DataGrid.Content.Header.Column>
                  <DataGrid.Content.Header.Column>E-mail</DataGrid.Content.Header.Column>
                  <DataGrid.Content.Header.Column>Função</DataGrid.Content.Header.Column>
                  <DataGrid.Content.Header.Column>Status</DataGrid.Content.Header.Column>
                </DataGrid.Content.Header.Root>
                <tbody>
                  {rows.map((record) => (
                    <DataGrid.Content.Item.Root key={record.id} id={record.id}>
                      <DataGrid.Content.Item.Column>{record.name}</DataGrid.Content.Item.Column>
                      <DataGrid.Content.Item.Column>{record.email}</DataGrid.Content.Item.Column>
                      <DataGrid.Content.Item.Column>{record.role}</DataGrid.Content.Item.Column>
                      <DataGrid.Content.Item.Column>{record.status === "ativo" ? "Ativo" : "Inativo"}</DataGrid.Content.Item.Column>
                    </DataGrid.Content.Item.Root>
                  ))}
                </tbody>
              </DataGrid.Content.Table>
            )}
            <DataGrid.Content.Footer.Pagination
              totalResults={filtered.length}
              totalPages={totalPages}
              currentPage={currentPage}
              pageSize={pageSize}
            />
          </DataGrid.Content.Root>
        </DataGrid.Root>
      </PageShell>
    </div>
  );
}
