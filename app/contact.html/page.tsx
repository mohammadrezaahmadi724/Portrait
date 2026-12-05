import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { ContactInfoCards } from "../../lib/cms-site/contact-public-ui";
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
  searchParams: Promise<{ error?: string }>;
}) {
  const page = await loadCmsSitePage("/contact.html");
  const contact = await getSiteContactForPublic();
  const { error } = await searchParams;
  const title = page?.title ?? "تماس با ما";
  const intro =
    page?.sections.find((s) => s.sectionType === "contact")?.data?.intro ??
    "برای ارتباط با تیم Portrait از فرم زیر یا کانال‌های رسمی استفاده کنید. در صورت غیرفعال بودن سرویس، پیام مناسب نمایش داده می‌شود.";

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <section className="breadcrumb pt-200 pb-80">
        <div className="container mxw-1650">
          <h1 className="breadcrumb-title">{title}</h1>
        </div>
      </section>
      <section className="contact-section pt-120 pb-120">
        <div className="container mxw-1650">
          <p className="mb-40">{String(intro)}</p>
          {error === "disabled" && (
            <p className="mb-40">ارسال پیام در حال حاضر فعال نیست.</p>
          )}
          <ContactInfoCards contact={contact} />
          <ContactSections />
        </div>
      </section>
    </SitePublicShell>
  );
}