import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AuthShell, Field, useEmailLink } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({ component: ResetPasswordPage });

function ResetPasswordPage() {
  const status = useEmailLink();
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage(error.message);
    setDone(true);
  }

  return (
    <AuthShell title={done ? "Password updated" : "Choose a new password"}>
      {done ? (
        <Link to="/" className="underline">Go to the home page</Link>
      ) : status === "ok" ? (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field
            label="New password (at least 8 characters)"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
          />
          <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
            Save password
          </Button>
        </form>
      ) : status === "failed" ? (
        <Link to="/forgot-password" className="underline">
          This link didn’t work. Request a new one
        </Link>
      ) : (
        <p>Checking your link…</p>
      )}
      <p role="status" className="text-sm">{message}</p>
    </AuthShell>
  );
}
