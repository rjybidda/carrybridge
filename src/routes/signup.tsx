import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { sendSignupEmail } from "@/routes/api/send-verification-email";

export const Route = createFileRoute("/signup")({ component: SignupPage });

function SignupPage() {
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const redirect = () => `${typeof window !== 'undefined' ? window.location.origin : 'https://carrybridge.in'}/verify-email`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const email = value("email");
    setBusy(true);
    setMessage("");
    const { data: result, error } = await supabase.auth.signUp({
      email,
      password: String(data.get("password") ?? ""),
      options: {
        emailRedirectTo: redirect(),
        data: {
          full_name: value("name"),
          phone: value("phone"),
          terms_version: "pilot-draft-1",
          terms_accepted_at: new Date().toISOString(),
        },
      },
    });
    setBusy(false);
    if (error) return setMessage(error.message);
    // A session here means email confirmation is switched off.
    if (result.session) return setMessage("Account created, but email verification is turned off.");
    // Send branded verification email via Brevo
    try {
      await sendSignupEmail({ data: { email, redirectTo: redirect() } });
    } catch (emailErr) {
      console.error("[Brevo] Failed to send verification email:", emailErr);
      setMessage(`Email send failed: ${emailErr instanceof Error ? emailErr.message : String(emailErr)}`);
    }
    setSentTo(email);
  }

  async function resend() {
    setBusy(true);
    try {
      await sendSignupEmail({ data: { email: sentTo, redirectTo: redirect() } });
      setMessage("Verification email sent again.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to resend email.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title={sentTo ? "Check your email" : "Create your account"}>
      {sentTo ? (
        <>
          <p className="text-muted-foreground">
            If {sentTo} is new to CarryBridge, we sent it a verification link. Check your spam folder
            too.
          </p>
          <Button className="w-full rounded-xl" onClick={resend} disabled={busy}>
            Resend email
          </Button>
          <Button
            variant="link"
            onClick={() => {
              setSentTo("");
              setMessage("");
            }}
          >
            Use a different email
          </Button>
        </>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field label="Full name" name="name" autoComplete="name" maxLength={100} />
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field
            label="Mobile number with country code"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+971 5X XXX XXXX"
            pattern="\+[0-9 ]{8,18}"
          />
          <Field
            label="Password (at least 8 characters)"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
          />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-success" />
            <span>
              I agree to the{" "}
              <Link to="/terms" target="_blank" className="underline">terms of use</Link> and{" "}
              <Link to="/privacy" target="_blank" className="underline">privacy notice</Link>.
            </span>
          </label>
          <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
      )}
      <p role="status" className="text-sm">{message}</p>
      <Link to="/login" className="text-sm underline">
        Already have an account? Sign in
      </Link>
    </AuthShell>
  );
}
