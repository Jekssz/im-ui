import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UI Core Playground",
  description: "Shared component development playground",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
