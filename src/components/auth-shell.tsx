import { useEffect, useState, type ReactNode } from "react";
import { SiteShell } from "@/components/site-chrome";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <div className="space-y-5 rounded-3xl border bg-card p-6 shadow-card sm:p-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
    </SiteShell>
  );
}

export function Field({
  label,
  ...props
}: React.ComponentProps<typeof Input> & { label: string; name: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.name}>{label}</Label>
      <Input id={props.name} required className="h-11 rounded-xl" {...props} />
    </div>
  );
}

/** Reads the session created by an emailed link. */
export function useEmailLink() {
  const [status, setStatus] = useState<"checking" | "ok" | "failed">("checking");
  useEffect(() => {
    if ((window.location.search + window.location.hash).includes("error")) {
      setStatus("failed");
      return;
    }
    supabase.auth
      .getSession()
      .then(({ data }) => setStatus(data.session ? "ok" : "failed"))
      .catch(() => setStatus("failed"));
  }, []);
  return status;
}
