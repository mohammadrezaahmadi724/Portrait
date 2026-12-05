import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { ContactBreadcrumb, ContactInfoCards } from "../../../lib/cms-site/contact-public-ui";
import { ContactSections } from "../../../lib/cms-site/sections/contact-sections";
import { loadCmsSitePage } from "../../../lib/cms-site/load-page";
import { getSiteContactForPublic } from "../../../lib/site-settings/load-contact";

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadCmsSitePage("/contact.html");
  return {
    title: page?.seoTitle ?? page?.title ?? "تماس با ما | Portrait",
    description: page?.seoDescription ?? undefined,
  };
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const page = await loadCmsSitePage("/contact.html");
  const contact = await getSiteContactForPublic();
  const { error, sent } = await searchParams;
  const title = page?.title ?? "تماس با ما";

  return (
    <SiteLayout>
      <ContactBreadcrumb title={title} />
      <section className="contact pb-150">
        <div className="container">
          {sent === "1" && <p className="mb-30 panel-muted">پیام شما ثبت شد. به زودی پاسخ می‌دهیم.</p>}
          {error === "disabled" && <p className="mb-40">ارسال پیام در حال حاضر فعال نیست.</p>}
          {error === "captcha" && <p className="mb-30">تأیید کپچا ناموفق بود.</p>}
          <ContactInfoCards contact={contact} />
          <ContactSections />
        </div>
      </section>
    </SiteLayout>
  );
}