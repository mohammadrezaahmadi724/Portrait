import Link from "next/link";
import type { SiteContact } from "../site-settings/defaults";

export function SiteFooter({ contact }: { contact: SiteContact }) {
  return (
    <footer className="footer footer-style-one pt-80 bg_img" data-background="/assets/img/logo/logo.svg">
      <div className="container">
        <div className="footer__info ul_li_between">
          <div className="footer__logo">
            <Link href="/">
              <img src="/assets/img/logo/logo.svg" alt="Portrait" />
            </Link>
          </div>
          <div className="footer__contact">
            <p>
              <bdi dir="ltr">{contact.phoneDisplay}</bdi>
            </p>
            <p>{contact.email}</p>
            <p>{contact.address}</p>
          </div>
        </div>
        <FooterLegalLinks />
      </div>
    </footer>
  );
}

function FooterLegalLinks() {
  return (
    <p className="footer__copyright">
      <Link href="/privacy-policy">حریم خصوصی</Link>
      {" · "}
      <Link href="/terms-conditions">قوانین</Link>
    </p>
  );
}