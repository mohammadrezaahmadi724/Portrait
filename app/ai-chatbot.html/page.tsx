import type { Metadata } from "next";
import { SitePublicShell } from "../../lib/portrait-chrome/site-public-shell";
import { loadCmsSitePage } from "../../lib/cms-site/load-page";
import { loadPublicShopPlans } from "../../lib/cms-site/load-shop-plans-public";
import {
  AiChatbotBrandSection,
  AiChatbotCtaSection,
  AiChatbotFaqSection,
  AiChatbotHeroSection,
  AiChatbotPricingSection,
  AiChatbotTestimonialSection,
  AiChatbotVideoSection,
} from "../../lib/cms-site/sections/ai-chatbot-sections";

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadCmsSitePage("/ai-chatbot.html");
  return {
    title: page?.seoTitle ?? page?.title ?? "چت‌بات هوش مصنوعی | Portrait",
    description: page?.seoDescription ?? undefined,
    alternates: page?.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
  };
}

export default async function AiChatbotHtmlPage() {
  const [page, plans] = await Promise.all([
    loadCmsSitePage("/ai-chatbot.html"),
    loadPublicShopPlans(),
  ]);
  const sections = page?.sections ?? [];

  return (
    <SitePublicShell headerPageId="index" loginHref="/login">
      <AiChatbotHeroSection sections={sections} />
      <AiChatbotVideoSection sections={sections} />
      <AiChatbotBrandSection sections={sections} />
      <AiChatbotTestimonialSection sections={sections} />
      <AiChatbotPricingSection sections={sections} plans={plans} />
      <AiChatbotFaqSection sections={sections} />
      <AiChatbotCtaSection sections={sections} />
    </SitePublicShell>
  );
}