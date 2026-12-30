import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  Handshake,
  LockKeyhole,
  MessageCircle,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { ItemPolicy } from "@/components/item-policy";
import { PilotBadge, SiteShell } from "@/components/site-chrome";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/safety")({
  head: () => ({
    meta: [
      { title: "Safety, Whitelist & FAQ — CarryBridge" },
      {
        name: "description",
        content:
          "Read CarryBridge's item whitelist, banned goods, open-box inspection standard, traveler rights, escrow and recipient PIN delivery process.",
      },
      { property: "og:title", content: "Safety, Whitelist & FAQ — CarryBridge" },
      {
        property: "og:description",
        content:
          "Every CarryBridge handoff starts with the box open and ends with a verified recipient PIN.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SafetyPage,
});

const faqs = [
  {
    question: "Can I send a sealed gift box or a parcel from someone else?",
    answer:
      "No. A factory-sealed retail product inside the parcel may stay sealed, but the outer parcel itself must be opened for the traveler to inspect. CarryBridge never accepts an uninspected box or a parcel whose contents the sender cannot explain.",
  },
  {
    question: "Who has the final right to decline an item?",
    answer:
      "The traveler. A category appearing on the whitelist does not make it mandatory to carry. The traveler can decline anything unexpected, damaged, incorrectly declared or uncomfortable to carry—even after an initial match.",
  },
  {
    question: "When does the traveler receive the payout?",
    answer:
      "Only after the delivery state is complete: the item has been inspected and sealed, and the recipient's 4-digit PIN is verified at arrival with a WhatsApp or support confirmation. The illustrative tracker shows this sequence without moving real money.",
  },
  {
    question: "What happens if the recipient is unavailable?",
    answer:
      "The delivery should not be marked complete and the payout should not be released. Keep the booking reference and seal details available for the support handoff while the delivery is reviewed.",
  },
  {
    question: "Can I send medicines, a phone or a power bank?",
    answer:
      "No. Medicines, electronics and lithium batteries are strictly banned in this pilot, along with cash, gold, jewelry, liquids and powders. Do not rely on airline rules alone: CarryBridge's whitelist is intentionally narrower.",
  },
  {
    question: "Are commercial quantities or business cargo allowed?",
    answer:
      "No. This pilot is only for pre-validated personal items in non-commercial quantities. Commercial cargo, resale stock and restricted goods are outside the service.",
  },
  {
    question: "What if a flight is delayed or cancelled?",
    answer:
      "The handoff should be paused before escrow is released. The pilot team would need to review the new flight details and available options with both parties; a delay never removes the inspection or recipient-PIN requirements.",
  },
  {
    question: "Are the matches and payments on this site live?",
    answer:
      "The match cards, booking reference, PIN and escrow tracker are clearly labeled pilot previews. Submitting a parcel or baggage form sends your details for review; it does not create a booking, charge a card or guarantee a match.",
  },
];

function SafetyPage() {
  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b bg-card">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-xs font-bold text-success">
              <ShieldCheck className="size-4" /> The CarryBridge safety standard
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              Every handoff starts with the box <span className="text-success">open.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Trust is built into the process: a narrow item list, a traveler’s right to say no,
              visible escrow and a recipient-only delivery PIN.
            </p>
            <Button asChild size="lg" className="mt-7 rounded-full px-6">
              <Link to="/browse">
                Explore pilot matches <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-[2rem] bg-primary p-7 text-primary-foreground shadow-lift sm:p-8">
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-success text-success-foreground">
                  <PackageCheck className="size-6" />
                </span>
                <PilotBadge dark />
              </div>
              <h2 className="mt-8 text-2xl font-bold">The four non-negotiables</h2>
              <div className="mt-6 space-y-4">
                {[
                  "Contents seen and approved",
                  "Tamper-evident seal attached",
                  "Escrow visible to both parties",
                  "Recipient PIN verified at arrival",
                ].map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-xl bg-primary-foreground/5 px-4 py-3 text-sm"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground/10 text-xs font-bold text-success">
                      0{index + 1}
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-success">
            Before you pack
          </p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            A short whitelist. A firm ban list.
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
            If an item does not clearly belong on the approved list, leave it out. There is no
            “declare it later” option.
          </p>
        </div>
        <div className="mt-10">
          <ItemPolicy />
        </div>
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning-soft p-5 text-warning-foreground">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-bold">Pilot limitation</p>
            <p className="mt-1 text-sm leading-6">
              CarryBridge is designed only for pre-validated personal items. No commercial cargo,
              restricted goods or exceptions based on item value. Airline and customs rules still
              apply in addition to this narrower list.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y bg-card py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-success">
                At the pickup point
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
                Inspect first.
                <br />
                Seal second.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
                A handoff is not a blind exchange. Both parties should be present for a calm,
                visible checklist before the tamper-evident seal goes on.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: FileCheck2,
                  title: "Check the declaration",
                  text: "Compare category, quantity, value and receipt against the approved request.",
                },
                {
                  icon: Eye,
                  title: "Open every outer parcel",
                  text: "See all contents from every side. Never accept an already taped-shut box.",
                },
                {
                  icon: UserCheck,
                  title: "Use the traveler’s veto",
                  text: "Pause or decline if anything differs. No explanation is worth forcing a carry.",
                },
                {
                  icon: PackageCheck,
                  title: "Seal and record",
                  text: "Repack together, attach the tamper-evident seal and record its reference.",
                },
              ].map((item) => (
                <article key={item.title} className="rounded-2xl border bg-background p-5">
                  <item.icon className="size-5 text-success" />
                  <h3 className="mt-4 text-base font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-3xl bg-primary p-7 text-primary-foreground">
            <LockKeyhole className="size-7 text-success" />
            <h2 className="mt-5 text-xl font-bold">Escrow keeps payment separate.</h2>
            <p className="mt-3 text-sm leading-6 text-primary-foreground/60">
              The sender’s illustrative ₹2,000 / 10 kg payment is held, not transferred. Both sides
              can see the amount and the conditions for release.
            </p>
          </article>
          <article className="rounded-3xl border bg-card p-7 shadow-card">
            <MessageCircle className="size-7 text-success" />
            <h2 className="mt-5 text-xl font-bold">PIN + confirmation closes the loop.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              The recipient provides the four-digit PIN only when the sealed parcel arrives.
              WhatsApp or a customer-support handoff records confirmation before payout.
            </p>
          </article>
          <article className="rounded-3xl border bg-card p-7 shadow-card">
            <Handshake className="size-7 text-success" />
            <h2 className="mt-5 text-xl font-bold">Support pauses, never bypasses.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              If a recipient, seal or flight detail does not match, delivery stays unresolved. A
              support review must never skip inspection or PIN verification.
            </p>
          </article>
        </div>
      </section>

      <section className="border-t bg-card py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-success">
              Good to know
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              Questions, answered plainly.
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              The rules are deliberately specific. If a situation is unclear, the safe answer is to
              pause the handoff.
            </p>
            <Button asChild variant="outline" className="mt-6 rounded-full">
              <Link to="/browse">
                Return to match board <ArrowRight />
              </Link>
            </Button>
          </div>
          <Accordion
            type="single"
            collapsible
            className="rounded-3xl border bg-background px-5 sm:px-7"
          >
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger className="py-5 text-sm font-semibold sm:text-base">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-5 text-sm leading-7 text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </SiteShell>
  );
}
