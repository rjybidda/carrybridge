import { Link } from "@tanstack/react-router";
import { BusFront, Plane, TrainFront } from "lucide-react";
import type { TransportMode } from "@/lib/carrybridge-data";
import { cn } from "@/lib/utils";

const modes = [
  { id: "flights" as const, label: "Flights", status: "Active", icon: Plane },
  { id: "trains" as const, label: "Trains", status: "RJY → BZA · Soon", icon: TrainFront },
  { id: "buses" as const, label: "Buses", status: "Coming soon", icon: BusFront },
];

export function TransportSwitcher({ active }: { active: TransportMode }) {
  return (
    <div
      className="inline-grid w-full grid-cols-3 rounded-2xl border bg-card p-1.5 shadow-xs sm:w-auto"
      aria-label="Transport mode"
    >
      {modes.map((mode) => {
        const Icon = mode.icon;
        const selected = active === mode.id;
        return (
          <Link
            key={mode.id}
            to="/"
            search={{ mode: mode.id }}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors sm:min-w-40",
              selected
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{mode.label}</span>
            <span
              className={cn(
                "hidden text-[10px] font-medium lg:inline",
                selected ? "text-primary-foreground/60" : "text-muted-foreground/70",
              )}
            >
              {mode.status}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
