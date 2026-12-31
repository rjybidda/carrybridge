import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendVerificationEmail } from "@/lib/brevo";

async function getAdmin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** email -> last sent timestamp ms */
const rateLimitStore = new Map<string, number>();
const RATE_LIMIT_MS = 60_000;

export const sendSignupEmail = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      redirectTo: z.string().url(),
    }),
  )
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase().trim();

    const lastSent = rateLimitStore.get(email) ?? 0;
    const elapsed = Date.now() - lastSent;
    if (elapsed < RATE_LIMIT_MS) {
      const waitSec = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
      throw new Error(`Please wait ${waitSec}s before requesting another email.`);
    }

    const admin = await getAdmin();
    const { data: linkData, error } = await admin.auth.admin.generateLink({
      type: "signup",
      email,
      options: { redirectTo: data.redirectTo },
    });
    if (error) throw new Error(`Supabase generateLink error: ${error.message}`);

    rateLimitStore.set(email, Date.now());
    await sendVerificationEmail(email, linkData.properties.action_link);
    return { sent: true };
  });
