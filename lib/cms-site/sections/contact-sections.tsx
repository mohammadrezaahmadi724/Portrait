import { ContactLoginPrompt } from "../contact-public-ui";

/** فرم تماس عمومی بدون ورود نیازمند تصمیم است؛ فقط لینک ورود. */
export async function ContactSections() {
  return <ContactLoginPrompt />;
}