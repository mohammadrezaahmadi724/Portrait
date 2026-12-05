import { notFound } from "next/navigation";
import { REQUEST_TYPES, type ServiceRequestType } from "../../../../lib/store/constants";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { ensureAnonymousSessionCookie } from "../../../../lib/auth/anonymous-session";
import { submitServiceRequest } from "./actions";

const LABELS: Record<ServiceRequestType, string> = {
  project: "درخواست پروژه",
  content_production: "درخواست تولید محتوا",
};

export default async function ServiceRequestPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  if (!(await isModuleEnabled("request_engine"))) notFound();
  await ensureAnonymousSessionCookie();
  const { type } = await params;
  if (!REQUEST_TYPES.includes(type as ServiceRequestType)) notFound();
  const rt = type as ServiceRequestType;

  return (
    <>
      <h1 style={{ marginTop: 0 }}>{LABELS[rt]}</h1>
      <form action={submitServiceRequest}>
        <input type="hidden" name="requestType" value={rt} />
        <p>
          <label>
            عنوان
            <br />
            <input name="title" required style={{ width: "100%", maxWidth: 480 }} />
          </label>
        </p>
        <p>
          <label>
            ایمیل تماس
            <br />
            <input name="contactEmail" type="email" style={{ width: "100%", maxWidth: 480 }} />
          </label>
        </p>
        <p>
          <label>
            شرح
            <br />
            <textarea name="body" required rows={6} style={{ width: "100%", maxWidth: 640 }} />
          </label>
        </p>
        <button type="submit">ثبت درخواست</button>
      </form>
    </>
  );
}