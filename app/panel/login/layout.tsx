import type { ReactNode } from "react";

export default function PanelLoginLayout({ children }: { children: ReactNode }) {
  return <div className="panel-login-wrap">{children}</div>;
}