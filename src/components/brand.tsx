import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="size-6">
        <path d="M8 11.5 16 7l8 4.5v10L16 26l-8-4.5v-10Z" stroke="currentColor" strokeWidth="2" />
        <path d="m8.5 11.8 7.5 4.3 7.5-4.3M16 16.2V26" stroke="currentColor" strokeWidth="2" />
        <path d="M12 9.3 20 14" stroke="currentColor" strokeWidth="2" />
        <path d="M5 7h5M5 7v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="CarryBridge home">
      <BrandMark className={inverse ? "bg-primary-foreground text-primary" : ""} />
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-[-0.04em]",
          inverse ? "text-primary-foreground" : "text-foreground",
        )}
      >
        Carry<span className={inverse ? "text-success" : "text-success"}>Bridge</span>
      </span>
    </Link>
  );
}
