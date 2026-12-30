import { ArrowRight, CheckCircle2, Headphones, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WhatsAppBanner({ onTrack }: { onTrack: () => void }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-success-soft p-7 sm:p-10 lg:p-12">
        <MessageCircle
          className="absolute -bottom-12 -right-8 size-64 rotate-[-10deg] text-success/8"
          strokeWidth={1}
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-success">
              <MessageCircle className="size-4" /> WhatsApp + human support
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-[-0.035em] sm:text-3xl">
              A confirmed handoff shouldn't wait on a payout.
            </h2>
            <p className="mt-3 text-sm leading-6 text-success/80 sm:text-base">
              Recipients verify their 4-digit PIN at arrival. A WhatsApp confirmation or
              customer-support handoff then closes the delivery loop, so the traveler payout can be
              released without guesswork.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-success">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4" /> Recipient PIN verified
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4" /> Escrow release recorded
              </span>
              <span className="flex items-center gap-1.5">
                <Headphones className="size-4" /> Support fallback
              </span>
            </div>
          </div>
          <Button
            onClick={onTrack}
            size="lg"
            className="relative rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
          >
            Try the delivery tracker <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
