import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Zhijing Demo",
  description: "Minimal Chinese AI visibility demo with Tongyi API as the primary provider."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
