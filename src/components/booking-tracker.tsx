import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  Headphones,
  LockKeyhole,
  MessageCircle,
  PackageCheck,
  Plane,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  airportCity,
  canReleasePayout,
  DEMO_DELIVERY_PIN,
  formatINR,
  formatPilotDate,
  type ParcelMatch,
  type TravelerMatch,
} from "@/lib/carrybridge-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const steps = [
  {
    title: "Match approved",
    description: "Item, route and terms accepted by both parties.",
    icon: CheckCircle2,
  },
  {
    title: "Escrow funded",
    description: "Sender payment is held—not sent to the traveler.",
    icon: LockKeyhole,
  },
  {
    title: "Inspected & sealed",
    description: "Open-box check complete; tamper-evident seal added.",
    icon: PackageCheck,
  },
  {
    title: "PIN-confirmed delivery",
    description: "Recipient PIN and WhatsApp confirmation release payout.",
    icon: ShieldCheck,
  },
];

interface BookingTrackerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  traveler?: TravelerMatch;
  parcel?: ParcelMatch;
}

export function BookingTracker({ open, onOpenChange, traveler, parcel }: BookingTrackerProps) {
  const [activeStep, setActiveStep] = useState(2);
  const [pin, setPin] = useState("");
  const [delivered, setDelivered] = useState(false);
  const origin = traveler?.origin ?? parcel?.origin ?? "AUH";
  const city = traveler?.city ?? parcel?.city ?? "Kochi";
  const code = traveler?.destination ?? parcel?.destination ?? "COK";
  const date = traveler?.date ?? parcel?.date ?? "2027-01-08";
  const weight = traveler?.weight ?? parcel?.weight ?? 10;
  const escrow = parcel?.fee ?? Math.round(weight * 200);
  const bookingRef = `CB-${origin}-${code}-1042`;
  const whatsappMessage = `CarryBridge delivery confirmation for ${bookingRef}. I confirm the recipient PIN was verified and the sealed parcel arrived.`;

  async function copyPin() {
    await navigator.clipboard.writeText(DEMO_DELIVERY_PIN);
    toast.success("Demo PIN copied. Share it only with the recipient.");
  }

  function verifyDelivery() {
    if (canReleasePayout(pin, activeStep >= 2)) {
      setDelivered(true);
      setActiveStep(3);
      toast.success("Demo delivery verified. Traveler payout is now marked as released.");
    } else {
      toast.error("That PIN doesn't match. Try the four-digit demo PIN shown above.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl p-0 sm:max-w-4xl">
        <div className="border-b bg-primary px-6 py-6 text-primary-foreground sm:px-8">
          <div className="pr-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-success">
              Interactive pilot tracker
            </p>
            <DialogHeader className="mt-2">
              <DialogTitle className="text-xl text-primary-foreground sm:text-2xl">
                Booking & escrow journey
              </DialogTitle>
              <DialogDescription className="text-primary-foreground/60">
                {bookingRef} · Demo only, no real payment
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="border-b p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold">Handoff progress</p>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                Click to preview
              </span>
            </div>
            <div className="mt-6">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const complete = index < activeStep || delivered;
                const current = index === activeStep && !delivered;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => {
                      setActiveStep(index);
                      setDelivered(false);
                    }}
                    className="group grid w-full grid-cols-[auto_minmax(0,1fr)] gap-3 text-left"
                  >
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full border transition-colors",
                          complete
                            ? "border-success bg-success text-success-foreground"
                            : current
                              ? "border-success bg-success-soft text-success"
                              : "bg-card text-muted-foreground",
                        )}
                      >
                        {complete ? (
                          <Check className="size-4" strokeWidth={3} />
                        ) : (
                          <Icon className="size-4" />
                        )}
                      </span>
                      {index < steps.length - 1 ? (
                        <span
                          className={cn(
                            "my-1 h-9 w-px",
                            index < activeStep ? "bg-success" : "bg-border",
                          )}
                        />
                      ) : null}
                    </div>
                    <div className="pb-4 pt-1">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          current ? "text-success" : "text-foreground",
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-muted p-3 text-[11px] leading-5 text-muted-foreground">
              <Clipboard className="mt-0.5 size-3.5 shrink-0" /> This tracker demonstrates the
              intended safety flow. It is not connected to a live escrow account.
            </div>
          </div>

          <div className="bg-secondary/60 p-6 sm:p-8">
            <div className="rounded-2xl border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-sky-soft text-primary">
                    <Plane className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">
                      {origin} → {code}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {airportCity(origin)} to {city}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-success">
                  {weight} kg
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Travel date</p>
                  <p className="mt-1 font-semibold">{formatPilotDate(date)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Escrow amount</p>
                  <p className="mt-1 font-semibold">{formatINR(escrow)}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-success/20 bg-success-soft p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-success">
                    Recipient delivery PIN
                  </p>
                  <p className="mt-1 text-xs text-success/75">
                    Share only when the sealed parcel arrives.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyPin}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-success shadow-xs"
                  aria-label="Copy demo delivery PIN"
                >
                  <Copy className="size-4" />
                </button>
              </div>
              <div className="mt-4 flex gap-2" aria-label={`Demo PIN ${DEMO_DELIVERY_PIN}`}>
                {DEMO_DELIVERY_PIN.split("").map((digit, index) => (
                  <span
                    key={`${digit}-${index}`}
                    className="flex h-12 flex-1 items-center justify-center rounded-xl bg-card font-display text-2xl font-extrabold text-primary shadow-xs"
                  >
                    {digit}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border bg-card p-5">
              <p className="text-sm font-semibold">Recipient confirms at arrival</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Enter the demo PIN to see the payout-release state.
              </p>
              <div className="mt-4 space-y-2">
                <Label htmlFor="delivery-pin">4-digit delivery PIN</Label>
                <div className="flex gap-2">
                  <Input
                    id="delivery-pin"
                    value={pin}
                    onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="••••"
                    className="h-11 rounded-xl text-center font-display text-lg tracking-[0.35em]"
                  />
                  <Button
                    onClick={verifyDelivery}
                    className="h-11 rounded-xl bg-success text-success-foreground hover:bg-success/90"
                  >
                    {delivered ? "Verified" : "Verify"}
                    <ArrowRight />
                  </Button>
                </div>
              </div>
              {delivered ? (
                <p
                  className="mt-3 flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-xs font-semibold text-success"
                  role="status"
                >
                  <CheckCircle2 className="size-4" /> Delivery confirmed · demo payout released
                </p>
              ) : null}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button asChild variant="outline" className="rounded-xl">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle /> Open WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" className="rounded-xl">
                  <Link to="/safety" onClick={() => onOpenChange(false)}>
                    <Headphones /> Support process
                  </Link>
                </Button>
              </div>
              <p className="mt-3 text-[11px] leading-4 text-muted-foreground">
                WhatsApp opens with a pre-filled confirmation; you choose the recipient and send it
                yourself.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
