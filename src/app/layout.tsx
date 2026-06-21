import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Splitslip — split the bill, settle up",
  description:
    "A free split-the-bill calculator. Add items, say who ordered what and who paid, and get the exact transfers needed to settle up.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {children}
      </body>
    </html>
  );
}