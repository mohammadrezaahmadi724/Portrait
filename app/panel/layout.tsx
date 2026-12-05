import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./panel.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function PanelRootLayout({ children }: { children: ReactNode }) {
  return <div className="panel-root" dir="rtl" lang="fa">{children}</div>;
}