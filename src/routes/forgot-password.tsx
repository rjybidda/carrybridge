import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthShell, Field } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPasswordPage });

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    setMessage(error ? error.message : "If that email has an account, a reset link is on its way.");
  }

  return (
    <AuthShell title="Reset your password">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
          Send reset link
        </Button>
      </form>
      <p role="status" className="text-sm">{message}</p>
      <Link to="/login" className="text-sm underline">Back to sign in</Link>
    </AuthShell>
  );
}
