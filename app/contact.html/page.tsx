import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { ContactBreadcrumb, ContactInfoCards } from "../../lib/cms-site/contact-public-ui";
import { ContactSections } from "../../lib/cms-site/sections/contact-sections";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import { getSiteContactForPublic } from "../../lib/site-settings/load-contact";

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadCmsSitePage("/contact.html");
  return {
    title: page?.seoTitle ?? page?.title ?? "تماس با ما | Portrait",
    description: page?.seoDescription ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function ContactHtmlPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const page = await loadCmsSitePage("/contact.html");
  const contact = await getSiteContactForPublic();
  const { error, sent } = await searchParams;
  const title = page?.title ?? "تماس با ما";
  const intro =
    page?.sections.find((s) => s.sectionType === "contact")?.data?.intro ??
    "برای ارتباط با تیم Portrait از کانال‌های رسمی زیر استفاده کنید.";

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <ContactBreadcrumb title={title} />
      <section className="contact pb-150">
        <div className="container">
          <p className="mb-30 mt-0">{String(intro)}</p>
          {sent === "1" && <p className="mb-30 panel-muted">پیام شما ثبت شد. به زودی پاسخ می‌دهیم.</p>}
          {error === "disabled" && (
            <p className="mb-40">ارسال پیام در حال حاضر فعال نیست.</p>
          )}
          {error === "captcha" && <p className="mb-30">تأیید کپچا ناموفق بود.</p>}
          {error === "rate" && <p className="mb-30">تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.</p>}
          {error === "fast" && <p className="mb-30">لطفاً فرم را با دقت پر کنید.</p>}
          {error && !["disabled", "captcha", "rate", "fast"].includes(error) && (
            <p className="mb-30">ارسال ناموفق بود. ورودی را بررسی کنید.</p>
          )}
          <ContactInfoCards contact={contact} />
          <ContactSections />
        </div>
      </section>
    </SitePublicShell>
  );
}