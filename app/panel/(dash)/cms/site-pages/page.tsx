import { redirect } from "next/navigation";
import { guardPanelPage } from "../../../../../lib/panel/page-access";

/** Thin wrapper: CMS site pages editor lives under /panel/cms/pages until full site-pages UI ships. */
export default async function CmsSitePagesRedirect() {
  await guardPanelPage("cms_site_pages");
  redirect("/panel/cms/pages");
}