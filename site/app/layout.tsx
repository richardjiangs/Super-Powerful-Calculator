import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Super Powerful Calculator — Download or run online",
  description:
    "An offline arbitrary-precision mathematical workbench for web, Mac and Android.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
