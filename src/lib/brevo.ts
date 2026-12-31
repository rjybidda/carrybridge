/**
 * Server-only Brevo (Sendinblue) SMTP helper.
 * Sends via Brevo's SMTP relay using fetch — no extra npm package needed.
 * Never import this from client-side code.
 */

function brevoEnv() {
  const smtpKey = process.env["BREVO_SMTP_KEY"];
  const from = process.env["BREVO_FROM_EMAIL"] ?? "noreply@carrybridge.app";
  const fromName = process.env["BREVO_FROM_NAME"] ?? "CarryBridge";
  if (!smtpKey) throw new Error("Missing env var: BREVO_SMTP_KEY");
  return { smtpKey, from, fromName };
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail({ to, subject, html }: SendEmailOptions) {
  const { smtpKey, from, fromName } = brevoEnv();

  // Brevo transactional email API (v3) — no SDK needed
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": smtpKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: fromName, email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Brevo error ${res.status}: ${text}`);
  }
  return res.json() as Promise<{ messageId: string }>;
}

export function sendVerificationEmail(to: string, verifyUrl: string) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'DM Sans',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:480px;background:#ffffff;border-radius:20px;border:1px solid #e2e8f0;overflow:hidden">
        <tr>
          <td style="background:#0f172a;padding:28px 32px">
            <p style="margin:0;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px">
              Carry<span style="color:#10b981">Bridge</span>
            </p>
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em">
              Verified baggage sharing · AUH ↔ India
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px">
            <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#0f172a">
              Confirm your email address
            </h1>
            <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6">
              Thanks for signing up. Click the button below to verify your email and activate your CarryBridge account.
              This link expires in <strong>24 hours</strong>.
            </p>
            <a href="${verifyUrl}"
               style="display:inline-block;background:#10b981;color:#ffffff;font-size:15px;font-weight:700;
                      text-decoration:none;padding:14px 32px;border-radius:12px;letter-spacing:0.01em">
              Verify my email
            </a>
            <p style="margin:28px 0 0;font-size:13px;color:#94a3b8;line-height:1.6">
              If you didn't create a CarryBridge account, you can safely ignore this email.
              Never share this link with anyone.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0">
            <p style="margin:0;font-size:12px;color:#94a3b8">
              CarryBridge · Abu Dhabi to India pilot ·
              <a href="https://carrybridge-flight-friends.lovable.app" style="color:#10b981;text-decoration:none">
                carrybridge-flight-friends.lovable.app
              </a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return sendEmail({
    to,
    subject: "Verify your CarryBridge email address",
    html,
  });
}

export function sendPasswordResetEmail(to: string, resetUrl: string) {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'DM Sans',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:480px;background:#ffffff;border-radius:20px;border:1px solid #e2e8f0;overflow:hidden">
        <tr>
          <td style="background:#0f172a;padding:28px 32px">
            <p style="margin:0;font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-0.3px">
              Carry<span style="color:#10b981">Bridge</span>
            </p>
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em">
              Verified baggage sharing · AUH ↔ India
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px">
            <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#0f172a">
              Reset your password
            </h1>
            <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.6">
              We received a request to reset your CarryBridge password.
              Click the button below to choose a new one. This link expires in <strong>1 hour</strong>.
            </p>
            <a href="${resetUrl}"
               style="display:inline-block;background:#10b981;color:#ffffff;font-size:15px;font-weight:700;
                      text-decoration:none;padding:14px 32px;border-radius:12px;letter-spacing:0.01em">
              Reset my password
            </a>
            <p style="margin:28px 0 0;font-size:13px;color:#94a3b8;line-height:1.6">
              If you didn't request a password reset, you can safely ignore this email.
              Never share this link with anyone.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0">
            <p style="margin:0;font-size:12px;color:#94a3b8">
              CarryBridge · Abu Dhabi to India pilot ·
              <a href="https://carrybridge-flight-friends.lovable.app" style="color:#10b981;text-decoration:none">
                carrybridge-flight-friends.lovable.app
              </a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return sendEmail({
    to,
    subject: "Reset your CarryBridge password",
    html,
  });
}
