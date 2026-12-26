"use client";

import { Suspense } from "react";
import Link from "next/link";
import { PageShell } from "@jekssz/im-ui/page-shell";
import { Feed } from "@jekssz/im-ui/feed";
import { CardProps } from "../../../dist/components/feed/card";

const data:CardProps[] = [
  { title: "Item 1", value: "Value 1", description: "Description 1", tooltipContent: "Tooltip 1" },
  { title: "Item 2", value: "Value 2", description: "Description 2", tooltipContent: "Tooltip 2" }
]

const statusOptions = { Ativo: "ativo", Inativo: "inativo" };

export default function DataGridPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Carregando exemplo...</p>}>
      <DataGridExample />
    </Suspense>
  );
}

function DataGridExample() {

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageShell
        title="Data Grid"
        actions={<Link href="/" className="rounded-md border px-3 py-2 text-sm">Voltar ao playground</Link>}
      >

        <div>

          <Feed.Page.Title title="Example Title">
            This is an example description for the title.
          </Feed.Page.Title>
          <Feed.Page.Description>
            This is an example description for the Description.
          </Feed.Page.Description>
          <Feed.Page.Section name="Example Section">
            <Feed.Page.Grid name="Example Grid">
              {data.map((item, index) => (
                <Feed.Card 
                  key={index}
                  title={item.title}
                  value={item.value}
                  description={item.description}
                  tooltipContent={item.tooltipContent}

                />
              ))}
            </Feed.Page.Grid>
            <Feed.Page.Grid name="Example Grid">
              {data.map((item, index) => (
                <Feed.Card 
                  key={index}
                  title={item.title}
                  value={item.value}
                  description={item.description}
                  tooltipContent={item.tooltipContent}

                />
              ))}
            </Feed.Page.Grid>
            <Feed.Page.Grid name="Example Grid">
              {data.map((item, index) => (
                <Feed.Card 
                  key={index}
                  title={item.title}
                  value={item.value}
                  description={item.description}
                  tooltipContent={item.tooltipContent}

                />
              ))}
            </Feed.Page.Grid>
            <Feed.Page.Grid name="Example Grid">
              {data.map((item, index) => (
                <Feed.Card 
                  key={index}
                  title={item.title}
                  value={item.value}
                  description={item.description}
                  tooltipContent={item.tooltipContent}

                />
              ))}
            </Feed.Page.Grid>
          </Feed.Page.Section>

        </div>

      </PageShell>
    </div>
  );
}
