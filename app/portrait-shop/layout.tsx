import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./portrait-shop.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PortraitShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="portrait-shop">
      <div className="shop-wrap">{children}</div>
    </div>
  );
}