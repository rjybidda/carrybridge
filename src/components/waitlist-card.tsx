import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Bell,
  BusFront,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageCircle,
  TrainFront,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import type { TransportMode } from "@/lib/carrybridge-data";
import { toast } from "sonner";

export function WaitlistCard({ mode }: { mode: Exclude<TransportMode, "flights"> }) {
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);
  const isTrain = mode === "trains";
  const Icon = isTrain ? TrainFront : BusFront;

  async function joinWaitlist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() && !whatsapp.trim()) {
      toast.error("Add an email or WhatsApp number to join the waitlist.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("waitlist_entries").insert({
      corridor: isTrain ? "trains-rjy-bza" : "buses",
      email: email.trim() || null,
      whatsapp: whatsapp.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error("We couldn't save your waitlist request. Please try again.");
      return;
    }
    setJoined(true);
  }

  return (
    <section className="relative overflow-hidden bg-background pb-20 pt-8 sm:pb-28">
      <div className="hero-grid pointer-events-none absolute inset-x-0 top-0 h-96 opacity-45" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border bg-card shadow-lift">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-7 sm:p-12 lg:p-16">
              <span className="inline-flex items-center gap-2 rounded-full bg-warning-soft px-3 py-1.5 text-xs font-bold text-warning">
                <Clock3 className="size-3.5" /> Coming in Phase 2
              </span>
              <Icon className="mt-8 size-10 text-success" strokeWidth={1.6} />
              <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] sm:text-5xl">
                {isTrain
                  ? "Short hops. The same careful handoff."
                  : "A simpler way to send between nearby cities."}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
                {isTrain
                  ? "We're exploring pre-approved parcel handoffs on the Rajahmundry to Vijayawada train corridor. No live train bookings yet—join the pilot list for an invite."
                  : "Our intercity bus corridor is being designed around scheduled pickup points and the same inspection-first rules. Join the list to help shape the first route."}
              </p>
              {isTrain ? (
                <div className="mt-8 flex max-w-md items-center gap-4 rounded-2xl bg-secondary p-5">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">FROM</p>
                    <p className="mt-1 font-display text-lg font-bold">Rajahmundry</p>
                    <p className="text-xs text-muted-foreground">RJY station</p>
                  </div>
                  <div className="relative h-px flex-1 bg-border">
                    <TrainFront className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 bg-secondary text-success" />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-muted-foreground">TO</p>
                    <p className="mt-1 font-display text-lg font-bold">Vijayawada</p>
                    <p className="text-xs text-muted-foreground">BZA station</p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 flex items-center gap-3 rounded-2xl bg-secondary p-5 text-sm text-muted-foreground">
                  <MapPin className="size-5 text-success" /> First bus corridors will be announced
                  to the waitlist.
                </div>
              )}
            </div>
            <div className="flex items-center bg-primary p-7 text-primary-foreground sm:p-12 lg:p-16">
              {joined ? (
                <div className="w-full text-center" role="status">
                  <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-foreground/10 text-success">
                    <CheckCircle2 className="size-8" />
                  </span>
                  <h2 className="mt-6 text-2xl font-bold">You're on the early-access list.</h2>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-primary-foreground/65">
                    We saved your contact for this corridor. We'll only use it for CarryBridge pilot
                    updates.
                  </p>
                </div>
              ) : (
                <div className="w-full">
                  <Bell className="size-7 text-success" />
                  <h2 className="mt-5 text-2xl font-bold">Be first across this corridor.</h2>
                  <p className="mt-2 text-sm leading-6 text-primary-foreground/60">
                    Leave either contact. No spam, just a pilot invitation when this route opens.
                  </p>
                  <form className="mt-7 space-y-5" onSubmit={joinWaitlist}>
                    <div className="space-y-2">
                      <Label htmlFor={`${mode}-email`} className="text-primary-foreground/80">
                        Email address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id={`${mode}-email`}
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                          className="h-12 border-primary-foreground/15 bg-primary-foreground/10 pl-10 text-primary-foreground placeholder:text-primary-foreground/35"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-primary-foreground/40">
                      <span className="h-px flex-1 bg-primary-foreground/10" />
                      OR
                      <span className="h-px flex-1 bg-primary-foreground/10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`${mode}-whatsapp`} className="text-primary-foreground/80">
                        WhatsApp number
                      </Label>
                      <div className="relative">
                        <MessageCircle className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary-foreground/45" />
                        <Input
                          id={`${mode}-whatsapp`}
                          type="tel"
                          value={whatsapp}
                          onChange={(event) => setWhatsapp(event.target.value)}
                          placeholder="+971 50 000 0000"
                          className="h-12 border-primary-foreground/15 bg-primary-foreground/10 pl-10 text-primary-foreground placeholder:text-primary-foreground/35"
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-12 w-full rounded-xl bg-success text-success-foreground hover:bg-success/90"
                    >
                      {submitting ? "Joining…" : "Join corridor waitlist"}
                      <ArrowRight />
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
