import { isModuleEnabled } from "../../modules/registry";
import { submitPublicContact } from "../contact-submit";

export async function ContactSections({
  sections,
}: {
  sections: { sectionType: string; data: Record<string, unknown> }[];
}) {
  const ticketsOn = await isModuleEnabled("tickets");
  const requestsOn = await isModuleEnabled("request_engine");
  const hasCmsContact = sections.some((s) => s.sectionType === "contact");

  if (!ticketsOn && !requestsOn) {
    return <p className="panel-muted">ارسال پیام در حال حاضر فعال نیست.</p>;
  }
  if (!hasCmsContact) {
    return <ContactForm />;
  }
  return <ContactForm />;
}

function ContactForm() {
  return (
    <form action={submitPublicContact} className="panel-card" style={{ maxWidth: 520 }}>
      <label className="panel-muted">موضوع</label>
      <input className="panel-input" name="subject" required maxLength={200} />
      <label className="panel-muted" style={{ marginTop: "1rem" }}>
        پیام
      </label>
      <textarea className="panel-input" name="body" required rows={5} maxLength={4000} />
      <button className="panel-btn" type="submit" style={{ marginTop: "1rem" }}>
        ارسال
      </button>
    </form>
  );
}