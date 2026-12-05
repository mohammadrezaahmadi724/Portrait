import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import { ContactSections } from "../../lib/cms-site/sections/contact-sections";

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadCmsSitePage("/contact.html");
  return {
    title: page?.seoTitle ?? page?.title ?? "تماس با ما | Portrait",
    description: page?.seoDescription ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function ContactHtmlPage() {
  const page = await loadCmsSitePage("/contact.html");
  const title = page?.title ?? "تماس با ما";
  const intro =
    page?.sections.find((s) => s.sectionType === "contact")?.data?.intro ??
    "برای ارتباط با تیم Portrait از فرم زیر یا کانال‌های رسمی استفاده کنید. در صورت غیرفعال بودن سرویس، پیام مناسب نمایش داده می‌شود.";

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <section className="breadcrumb" style={{ paddingTop: "8rem" }}>
        <div className="container mxw-1650">
          <h1>{title}</h1>
        </div>
      </section>
      <section className="contact-section pt-120 pb-120">
        <div className="container mxw-1650">
          <p className="mb-40">{String(intro)}</p>
          <ContactSections sections={page?.sections ?? []} />
        </div>
      </section>
    </SitePublicShell>
  );
}