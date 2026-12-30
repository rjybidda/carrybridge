import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendVerificationEmail } from "@/lib/brevo";

/** email -> last sent timestamp ms */
const rateLimitStore = new Map<string, number>();
const RATE_LIMIT_MS = 60_000;

export const sendSignupEmail = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      verifyUrl: z.string().url(),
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

    rateLimitStore.set(email, Date.now());
    await sendVerificationEmail(email, data.verifyUrl);
    return { sent: true };
  });
