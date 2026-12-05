import { isCaptchaRequiredForForm } from "../../captcha/settings";
import { ContactLoginPrompt } from "../contact-public-ui";
import { ContactFormPublic } from "../contact-form-public";
import { isModuleEnabled } from "../../modules/registry";

export async function ContactSections() {
  const formOn = await isModuleEnabled("contact_form");
  if (!formOn) {
    return <ContactLoginPrompt />;
  }
  const captchaEnabled = await isCaptchaRequiredForForm("contact_form");
  return <ContactFormPublic captchaEnabled={captchaEnabled} />;
}