import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { sendResetEmail } from "@/routes/api/send-reset-email";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPasswordPage });

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setBusy(true);
    setMessage("");
    try {
      await sendResetEmail({
        data: {
          email,
          redirectTo: `${typeof window !== 'undefined' ? window.location.origin : 'https://carrybridge.in'}/reset-password`,
        },
      });
      setMessage("If that email has an account, a reset link is on its way. Check your spam folder too.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Reset your password">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
          {busy ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p role="status" className="text-sm">{message}</p>
      <Link to="/login" className="text-sm underline">Back to sign in</Link>
    </AuthShell>
  );
}
