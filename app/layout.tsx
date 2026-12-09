import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Block Library — Minecraft",
  description: "Odkrywaj schematy, mapy, mody i resourcepacki do Minecrafta.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
