import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  airportCity,
  destinations,
  flightAirports,
  isSupportedFlightRoute,
  uaeAirports,
} from "@/lib/carrybridge-data";

export function FlightRouteFields({
  origin,
  destination,
  onChange,
  prefix,
}: {
  origin: string;
  destination: string;
  onChange: (origin: string, destination: string) => void;
  prefix: string;
}) {
  const toAirports = uaeAirports.some((airport) => airport.code === origin)
    ? destinations
    : uaeAirports;
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-origin`}>From airport</Label>
        <Select
          value={origin}
          onValueChange={(next) =>
            onChange(
              next,
              isSupportedFlightRoute(next, destination)
                ? destination
                : uaeAirports.some((airport) => airport.code === next)
                  ? "COK"
                  : "DXB",
            )
          }
        >
          <SelectTrigger id={`${prefix}-origin`} className="h-11 w-full rounded-xl">
            <SelectValue>
              {airportCity(origin)} · {origin}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {flightAirports.map((airport) => (
              <SelectItem key={airport.code} value={airport.code}>
                {airport.city} · {airport.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11 rounded-xl"
        aria-label="Swap flight direction"
        onClick={() => onChange(destination, origin)}
      >
        <ArrowLeftRight className="size-4" />
      </Button>
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-destination`}>To airport</Label>
        <Select
          key={toAirports === destinations ? "india" : "uae"}
          value={destination}
          onValueChange={(next) => {
            if (isSupportedFlightRoute(origin, next)) onChange(origin, next);
          }}
        >
          <SelectTrigger id={`${prefix}-destination`} className="h-11 w-full rounded-xl">
            <SelectValue>
              {airportCity(destination)} · {destination}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {toAirports.map((airport) => (
              <SelectItem key={airport.code} value={airport.code}>
                {airport.city} · {airport.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
