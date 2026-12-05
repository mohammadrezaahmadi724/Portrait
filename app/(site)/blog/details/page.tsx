import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteLayout } from "../../../../lib/site-chrome/site-layout";
import { BlogDetailsPageMain } from "../../../../lib/site-public/generated/blog-details/page-main";

export const metadata: Metadata = { title: "جزئیات مقاله | Portrait" };

export default async function BlogDetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  if (slug?.trim()) redirect(`/blog/${encodeURIComponent(slug.trim())}`);
  return (
    <SiteLayout headerPageId="blog-details" footerPageId="team">
      <h1 className="visually-hidden">جزئیات مقاله</h1>
      <BlogDetailsPageMain />
    </SiteLayout>
  );
}