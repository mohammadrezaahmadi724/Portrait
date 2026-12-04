import type { ReactNode } from "react";
import "./panel.css";

export default function PanelRootLayout({ children }: { children: ReactNode }) {
  return <div className="panel-root">{children}</div>;
}