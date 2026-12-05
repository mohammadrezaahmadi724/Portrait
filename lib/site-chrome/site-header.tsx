import Link from "next/link";
import { SiteAuthButton } from "./site-auth-button";

const NAV = [
  { href: "/", label: "خانه" },
  { href: "/about", label: "درباره ما" },
  { href: "/service", label: "خدمات" },
  { href: "/blog", label: "مقالات" },
  { href: "/project", label: "پروژه" },
  { href: "/contact", label: "تماس با ما" },
];

export function SiteHeader() {
  return (
    <header id="xb-header-area" className="header-area header-style--one header-transparent is-sticky">
      <div className="xb-header stricky">
        <div className="container mxw-1650">
          <div className="header__wrap ul_li_between">
            <div className="xb-header-logo">
              <Link href="/" className="logo1">
                <img src="/assets/img/logo/logo.svg" alt="Portrait" />
              </Link>
            </div>
            <nav className="main-menu collapse navbar-collapse" aria-label="منوی اصلی">
              <ul>
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="header-btn">
              <SiteAuthButton />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}