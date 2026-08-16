import type { Metadata } from "next";
import "../styles/index.css";

export const metadata: Metadata = {
  title: "NeighborAI",
  description: "AI-powered neighborhood discovery and support platform.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
