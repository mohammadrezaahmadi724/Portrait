import type { Metadata, ReactNode } from "react";
import "./panel.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function PanelRootLayout({ children }: { children: ReactNode }) {
  return <div className="panel-root">{children}</div>;
}