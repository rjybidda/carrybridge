import { Check, PackageCheck, ShieldAlert, X } from "lucide-react";
import { bannedItems } from "@/lib/carrybridge-data";

const allowedItems = [
  {
    title: "Factory-sealed food",
    note: "Snacks, dates and chocolates in original, sealed packaging.",
  },
  {
    title: "Personal clothes & footwear",
    note: "Non-commercial quantities for family or personal use.",
  },
  {
    title: "Sealed toiletries with receipt",
    note: "Original packaging and a purchase receipt are required.",
  },
];

export function ItemPolicy({ compact = false }: { compact?: boolean }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-success/20 bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-success-soft text-success">
            <PackageCheck className="size-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-success">
              Approved list
            </p>
            <h3 className="mt-0.5 text-xl font-bold">What you can send</h3>
          </div>
        </div>
        <div className="mt-6 space-y-5">
          {allowedItems.map((item) => (
            <div key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-success-soft text-success">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <div>
                <h4 className="text-sm font-semibold">{item.title}</h4>
                {!compact ? (
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.note}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-7 rounded-xl bg-success-soft px-4 py-3 text-xs leading-5 text-success">
          The traveler still has the final right to approve or decline any item after inspection.
        </p>
      </section>
      <section className="rounded-3xl border border-warning/20 bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-warning-soft text-warning">
            <ShieldAlert className="size-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-warning">
              Never accepted
            </p>
            <h3 className="mt-0.5 text-xl font-bold">Strictly banned items</h3>
          </div>
        </div>
        <div className="mt-6 space-y-5">
          {bannedItems.map((item) => (
            <div key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-warning-soft text-warning">
                <X className="size-3.5" strokeWidth={3} />
              </span>
              <div>
                <h4 className="text-sm font-semibold">{item.title}</h4>
                {!compact ? (
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.note}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
