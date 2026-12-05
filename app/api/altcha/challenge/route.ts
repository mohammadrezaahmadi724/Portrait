import { createAltchaChallengeJson } from "../../../../lib/captcha/altcha";
import { isModuleEnabled } from "../../../../lib/modules/registry";

export async function GET() {
  if (!(await isModuleEnabled("captcha"))) {
    return Response.json({ error: "disabled" }, { status: 404 });
  }
  const challenge = await createAltchaChallengeJson();
  if (!challenge) {
    return Response.json({ error: "config" }, { status: 503 });
  }
  return Response.json(challenge);
}