import type { ReactNode } from "react";

/** Required for App Router pages (/panel, /portrait-cms). Does not wrap root Route Handlers (GET /). */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}