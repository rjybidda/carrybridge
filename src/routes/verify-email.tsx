import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell, useEmailLink } from "@/components/auth-shell";

export const Route = createFileRoute("/verify-email")({ component: VerifyEmailPage });

function VerifyEmailPage() {
  const status = useEmailLink();
  const title = {
    checking: "Verifying your email…",
    ok: "Email verified",
    failed: "We couldn’t confirm this link",
  }[status];

  return (
    <AuthShell title={title}>
      {status === "ok" && <Link to="/" className="underline">Go to the home page</Link>}
      {status === "failed" && (
        <>
          <p className="text-muted-foreground">
            It may have expired or been used already. Try signing in first.
          </p>
          <Link to="/login" className="underline">Sign in</Link>
        </>
      )}
    </AuthShell>
  );
}
