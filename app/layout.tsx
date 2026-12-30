import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "K-Shark | On-Grid Solar Quotation", description: "K-Shark Power Technologies quotation generator" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
