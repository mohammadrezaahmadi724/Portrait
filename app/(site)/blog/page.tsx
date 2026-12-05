import type { Metadata } from "next";
import { SiteLayout } from "../../../lib/site-chrome/site-layout";
import { BlogPageMain } from "../../../lib/site-public/generated/blog/page-main";

export const metadata: Metadata = { title: "مقالات | Portrait" };

export default function BlogPage() {
  return (
    <SiteLayout headerPageId="blog" footerPageId="team">
      <h1 className="visually-hidden">مقالات</h1>
      <BlogPageMain />
    </SiteLayout>
  );
}