import { AuthShell } from "@/components/auth-shell";

export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <AuthShell title={title}>
      <p className="text-sm font-semibold">Draft for the pilot, awaiting legal review.</p>
      {sections.map(([heading, body]) => (
        <section key={heading}>
          <h2 className="font-semibold">{heading}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{body}</p>
        </section>
      ))}
    </AuthShell>
  );
}
