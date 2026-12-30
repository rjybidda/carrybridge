import { useState, useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, Settings, ShieldCheck, X } from "lucide-react";
import { AccountLink } from "@/components/account-link";
import { ContactInfo } from "@/components/contact-info";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Home", to: "/" as const },
  { label: "Browse matches", to: "/browse" as const },
  { label: "My bookings", to: "/bookings" as const },
  { label: "Safety & FAQ", to: "/safety" as const },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const adminEmail = import.meta.env["VITE_ADMIN_EMAIL"] ?? "";
    if (!adminEmail) return;
    supabase.auth.getUser().then(({ data }) => {
      setIsAdmin(data.user?.email === adminEmail);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsAdmin(session?.user?.email === adminEmail);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "text-sm font-medium transition-colors hover:text-success",
                pathname === item.to ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <div className="hidden items-center gap-1.5 text-xs font-semibold text-success xl:flex">
            <ShieldCheck className="size-4" /> Escrow protected
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              className={cn(
                "flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-success",
                pathname === "/admin" ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <Settings className="size-4" /> Admin
            </Link>
          )}
          <AccountLink />
          <Button asChild className="rounded-full px-5">
            <Link to="/browse" search={{ intent: "traveler" }}>
              List extra baggage <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-full border bg-card md:hidden"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open ? (
        <div className="border-t bg-background px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="border-b py-3.5 text-sm font-medium last:border-0"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="border-b py-3.5 text-sm font-medium text-success last:border-0"
              >
                Admin review
              </Link>
            )}
          </nav>
          <div className="py-3">
            <AccountLink onNavigate={() => setOpen(false)} />
          </div>
          <Button asChild className="mt-4 w-full rounded-full">
            <Link to="/browse" search={{ intent: "traveler" }} onClick={() => setOpen(false)}>
              List extra baggage <ArrowUpRight />
            </Link>
          </Button>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
        <div>
          <Brand inverse />
          <p className="mt-4 max-w-sm text-sm leading-6 text-primary-foreground/65">
            A more thoughtful way to send approved personal items, built around visible inspections
            and confirmed handoffs.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-foreground/8 px-3 py-1.5 text-xs text-primary-foreground/80">
            <span className="size-1.5 rounded-full bg-success" /> UAE ↔ India pilot
          </div>
          <div className="mt-5 text-primary-foreground/80">
            <ContactInfo />
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Explore</h3>
          <div className="mt-4 flex flex-col items-start gap-3 text-sm text-primary-foreground/65">
            <Link to="/browse" className="hover:text-primary-foreground">
              Browse flight matches
            </Link>
            <Link
              to="/browse"
              search={{ intent: "sender" }}
              className="hover:text-primary-foreground"
            >
              Send a parcel
            </Link>
            <Link
              to="/browse"
              search={{ intent: "traveler" }}
              className="hover:text-primary-foreground"
            >
              List extra baggage
            </Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Trust & future corridors</h3>
          <div className="mt-4 flex flex-col items-start gap-3 text-sm text-primary-foreground/65">
            <Link to="/terms" className="hover:text-primary-foreground">
              Terms of use
            </Link>
            <Link to="/privacy" className="hover:text-primary-foreground">
              Privacy notice
            </Link>
            <Link to="/safety" className="hover:text-primary-foreground">
              Safety & item policy
            </Link>
            <Link to="/safety" className="hover:text-primary-foreground">
              Frequently asked questions
            </Link>
            <Link to="/" search={{ mode: "trains" }} className="hover:text-primary-foreground">
              RJY → BZA train waitlist
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 CarryBridge. Pilot experience.</p>
          <p>No commercial cargo. No restricted goods. Every item inspected.</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PilotBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.13em]",
        dark
          ? "border-primary-foreground/15 bg-primary-foreground/5 text-primary-foreground/75"
          : "border-success/20 bg-success-soft text-success",
      )}
    >
      <span className={cn("size-1.5 rounded-full", dark ? "bg-success" : "bg-success")} />
      Pilot preview data
    </span>
  );
}
