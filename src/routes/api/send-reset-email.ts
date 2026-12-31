import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendPasswordResetEmail } from "@/lib/brevo";
import { supabase } from "@/integrations/supabase/client";

async function getAdmin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const rateLimitStore = new Map<string, number>();
const RATE_LIMIT_MS = 60_000;

export const sendResetEmail = createServerFn({ method: "POST" })
  .validator(z.object({
    email: z.string().email(),
    redirectTo: z.string().url(),
  }))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase().trim();

    const lastSent = rateLimitStore.get(email) ?? 0;
    const elapsed = Date.now() - lastSent;
    if (elapsed < RATE_LIMIT_MS) {
      const waitSec = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
      throw new Error(`Please wait ${waitSec}s before requesting another email.`);
    }

    rateLimitStore.set(email, Date.now());

    // Try Brevo with a real token link via service role key
    try {
      const admin = await getAdmin();
      const { data: linkData, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email,
        options: { redirectTo: data.redirectTo },
      });
      if (!error && linkData?.properties?.action_link) {
        await sendPasswordResetEmail(email, linkData.properties.action_link);
        return { sent: true };
      }
      console.warn("[sendResetEmail] generateLink failed:", error?.message);
    } catch (e) {
      console.warn("[sendResetEmail] generateLink exception:", e);
    }

    // Fallback: Supabase sends its own email
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: data.redirectTo,
    });
    if (resetError) throw new Error(resetError.message);
    return { sent: true };
  });
