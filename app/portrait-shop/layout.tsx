import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PortraitShopShell } from "../../lib/portrait-chrome/shop-shell";
import "./portrait-shop.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PortraitShopLayout({ children }: { children: ReactNode }) {
  return <PortraitShopShell>{children}</PortraitShopShell>;
}