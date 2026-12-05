import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./panel.css";
import "./panel-cloud.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function PanelRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="panel-root" dir="rtl" lang="fa">
      <link rel="stylesheet" href="/site-font.css" />
      {children}
    </div>
  );
}