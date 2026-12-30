import { WeightInput } from "@/components/weight-input";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ImagePlus,
  Info,
  Loader2,
  LockKeyhole,
  Package,
  Plane,
  ShieldCheck,
  X,
} from "lucide-react";
import { FlightRouteFields } from "@/components/flight-route-fields";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  allowedCategories,
  DEFAULT_TRAVEL_DATE,
  isSupportedFlightRoute,
  formatINR,
  PILOT_DATE_MIN,
} from "@/lib/carrybridge-data";
import { toast } from "sonner";

interface ListingDialogProps {
  kind: "sender" | "traveler";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDestination?: string;
  defaultOrigin?: string;
}

export function ListingDialog({
  kind,
  open,
  onOpenChange,
  defaultDestination = "COK",
  defaultOrigin = "AUH",
}: ListingDialogProps) {
  const isSender = kind === "sender";
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(
    isSupportedFlightRoute(defaultOrigin, defaultDestination) ? defaultDestination : "COK",
  );
  const [weight, setWeight] = useState("10");
  const [startDate, setStartDate] = useState(DEFAULT_TRAVEL_DATE);
  const [endDate, setEndDate] = useState(DEFAULT_TRAVEL_DATE);
  const [departureDate, setDepartureDate] = useState(DEFAULT_TRAVEL_DATE);
  const [arrivalWindow, setArrivalWindow] = useState("02:00–04:00");
  const [payout, setPayout] = useState("1400");
  const [category, setCategory] = useState<string>(allowedCategories[0]);
  const [declaredValue, setDeclaredValue] = useState("3000");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [approvedOnly, setApprovedOnly] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function selectPhoto(file: File | null) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Item photos must be 5 MB or smaller.");
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() && !whatsapp.trim()) {
      toast.error("Add an email or WhatsApp number so the pilot team can reach you.");
      return;
    }
    if (isSender && !photo) {
      toast.error("Add a clear photo of the item you want to send.");
      return;
    }
    if (!approvedOnly) {
      toast.error(
        isSender
          ? "Confirm that your item follows the whitelist."
          : "Confirm that you will inspect every parcel.",
      );
      return;
    }
    if (!isSupportedFlightRoute(origin, destination)) {
      toast.error("Choose one Indian airport and one UAE airport.");
      return;
    }
    setSubmitting(true);

    if (isSender && photo) {
      const safeName = photo.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
      const photoPath = `submissions/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("parcel-photos")
        .upload(photoPath, photo, {
          contentType: photo.type,
          upsert: false,
        });
      if (uploadError) {
        setSubmitting(false);
        toast.error("The item photo couldn't be uploaded. Please try again.");
        return;
      }
      const { error } = await supabase.from("parcel_requests").insert({
        origin,
        destination,
        travel_start: startDate,
        travel_end: endDate,
        weight_kg: Number(weight),
        category,
        declared_value_inr: Number(declaredValue),
        photo_path: photoPath,
        contact_email: email.trim() || null,
        contact_whatsapp: whatsapp.trim() || null,
      });
      setSubmitting(false);
      if (error) {
        toast.error("We couldn't save your parcel request. Please try again.");
        return;
      }
    } else {
      const { error } = await supabase.from("traveler_listings").insert({
        origin,
        destination,
        departure_date: departureDate,
        available_weight_kg: Number(weight),
        arrival_window: arrivalWindow,
        expected_payout_inr: Number(payout),
        contact_email: email.trim() || null,
        contact_whatsapp: whatsapp.trim() || null,
      });
      setSubmitting(false);
      if (error) {
        toast.error("We couldn't save your baggage listing. Please try again.");
        return;
      }
    }
    setSubmitted(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setSubmitted(false);
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl p-0 sm:max-w-2xl">
        {submitted ? (
          <div className="px-6 py-14 text-center sm:px-12">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="size-8" />
            </span>
            <DialogHeader className="mt-6 text-center sm:text-center">
              <DialogTitle className="text-2xl">Submitted for pilot review.</DialogTitle>
              <DialogDescription className="mx-auto max-w-md text-sm leading-6">
                {isSender
                  ? "Your item details and private photo are saved. The pilot team will review eligibility before suggesting a traveler—no booking or payment has been created."
                  : "Your baggage space is saved for review. The pilot team will verify the flight details before it can appear as an approved match."}
              </DialogDescription>
            </DialogHeader>
            <Button onClick={() => handleOpenChange(false)} className="mt-7 rounded-full px-7">
              Done <Check />
            </Button>
          </div>
        ) : (
          <>
            <div className="border-b bg-secondary px-6 py-6 sm:px-8">
              <div className="flex items-center gap-3 pr-8">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  {isSender ? <Package className="size-5" /> : <Plane className="size-5" />}
                </span>
                <DialogHeader>
                  <DialogTitle className="text-xl">
                    {isSender ? "Send a parcel" : "List extra baggage"}
                  </DialogTitle>
                  <DialogDescription className="text-xs sm:text-sm">
                    {isSender
                      ? "Tell us what you're sending. Pre-approved items only."
                      : "Turn unused luggage allowance into a helpful handoff."}
                  </DialogDescription>
                </DialogHeader>
              </div>
            </div>
            <form onSubmit={submitListing} className="space-y-6 px-6 py-6 sm:px-8">
              <FlightRouteFields
                prefix={kind}
                origin={origin}
                destination={destination}
                onChange={(from, to) => {
                  setOrigin(from);
                  setDestination(to);
                }}
              />
              <p className="text-xs text-muted-foreground">
                UAE ↔ India · Both directions use the same inspection, escrow and PIN safeguards.
                Flight availability and destination import eligibility require review. Prices below
                are illustrative INR amounts.
              </p>

              {isSender ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="parcel-start">Travel window starts</Label>
                    <Input
                      id="parcel-start"
                      required
                      type="date"
                      min={PILOT_DATE_MIN}
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parcel-end">Travel window ends</Label>
                    <Input
                      id="parcel-end"
                      required
                      type="date"
                      min={startDate}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="traveler-date">Departure date</Label>
                    <Input
                      id="traveler-date"
                      required
                      type="date"
                      min={PILOT_DATE_MIN}
                      value={departureDate}
                      onChange={(event) => setDepartureDate(event.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="arrival-window">Destination arrival window</Label>
                    <Input
                      id="arrival-window"
                      required
                      value={arrivalWindow}
                      onChange={(event) => setArrivalWindow(event.target.value)}
                      placeholder="e.g. 02:00–04:00"
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor={`${kind}-weight`}>
                  {isSender ? "Parcel weight" : "Available weight"}
                </Label>
                <WeightInput id={`${kind}-weight`} value={weight} onChange={setWeight} />
              </div>

              {isSender ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="parcel-category">Whitelisted item category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger id="parcel-category" className="h-11 w-full rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {allowedCategories.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="declared-value">Declared item value (₹)</Label>
                    <Input
                      id="declared-value"
                      required
                      type="number"
                      min="0"
                      max="100000"
                      step="100"
                      value={declaredValue}
                      onChange={(event) => setDeclaredValue(event.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-photo">
                      Item photo{" "}
                      <span className="font-normal text-muted-foreground">· private, max 5 MB</span>
                    </Label>
                    <label
                      htmlFor="item-photo"
                      className="flex min-h-28 cursor-pointer items-center justify-center rounded-2xl border border-dashed bg-secondary p-4 text-center hover:bg-accent"
                    >
                      <input
                        id="item-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(event) => selectPhoto(event.target.files?.[0] ?? null)}
                      />
                      {photoPreview ? (
                        <span className="flex w-full items-center gap-4 text-left">
                          <img
                            src={photoPreview}
                            alt="Selected parcel item preview"
                            className="size-20 rounded-xl object-cover"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">
                              {photo?.name}
                            </span>
                            <span className="mt-1 block text-xs text-success">
                              Photo ready for private review
                            </span>
                          </span>
                          <Camera className="ml-auto size-5 shrink-0 text-muted-foreground" />
                        </span>
                      ) : (
                        <span>
                          <ImagePlus className="mx-auto size-6 text-success" />
                          <span className="mt-2 block text-sm font-semibold">
                            Add a clear item photo
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            JPG, PNG or WebP
                          </span>
                        </span>
                      )}
                    </label>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="expected-payout">Expected payout for {weight} kg (₹)</Label>
                  <Input
                    id="expected-payout"
                    required
                    type="number"
                    min="0"
                    max="10000"
                    step="50"
                    value={payout}
                    onChange={(event) => setPayout(event.target.value)}
                    className="h-11 rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">
                    Typical pilot expectation: ₹1,200–₹1,400 per 10 kg.
                  </p>
                </div>
              )}

              <div className="rounded-2xl border p-4">
                <p className="text-sm font-semibold">How can the pilot team reach you?</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add at least one contact. Used only to review this request.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`${kind}-contact-email`}>Email</Label>
                    <Input
                      id={`${kind}-contact-email`}
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`${kind}-contact-whatsapp`}>WhatsApp</Label>
                    <Input
                      id={`${kind}-contact-whatsapp`}
                      type="tel"
                      value={whatsapp}
                      onChange={(event) => setWhatsapp(event.target.value)}
                      placeholder="+91… or +971…"
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-muted p-4 text-xs leading-5 text-muted-foreground">
                <input
                  type="checkbox"
                  checked={approvedOnly}
                  onChange={(event) => setApprovedOnly(event.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-success"
                />
                <span>
                  {isSender
                    ? "I confirm this item is on the whitelist, accurately declared, and will be opened for inspection before handoff."
                    : "I will personally inspect every item, can decline anything outside the whitelist, and will use a tamper-evident seal after approval."}
                </span>
              </label>

              <div className="flex items-center justify-between gap-4 rounded-xl bg-success-soft px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-success">
                  <LockKeyhole className="size-4" />
                  {isSender
                    ? `Illustrative escrow: ${formatINR(Math.round(Number(weight) * 200))}`
                    : "Payout only after PIN-confirmed delivery"}
                </div>
                <ShieldCheck className="size-5 shrink-0 text-success" />
              </div>
              <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl">
                {submitting ? <Loader2 className="animate-spin" /> : null}
                {submitting
                  ? "Saving securely…"
                  : isSender
                    ? "Submit parcel for review"
                    : "Submit baggage for review"}
                <ArrowRight />
              </Button>
              <p className="flex items-start gap-2 text-center text-[11px] leading-4 text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                This pilot form does not create a live booking or collect payment.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
