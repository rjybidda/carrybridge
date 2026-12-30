import { describe, expect, it } from "vitest";
import {
  allowedCategories,
  canReleasePayout,
  DEMO_DELIVERY_PIN,
  isWhitelistedCategory,
  pilotEconomics,
  isSupportedFlightRoute,
  matchesFlightFilters,
  uaeAirports,
  destinations,
} from "@/lib/carrybridge-data";

describe("pilot trust rules", () => {
  it("keeps the illustrative 10 kg fee breakdown equal to the ₹2,000 sender fee", () => {
    const total =
      pilotEconomics.travelerPayout +
      pilotEconomics.escrowAndSupport +
      pilotEconomics.inspectionAndOperations;
    expect(total).toBe(pilotEconomics.senderFee);
    expect(pilotEconomics.senderFee).toBe(2000);
    expect(pilotEconomics.travelerPayout).toBeGreaterThanOrEqual(1200);
    expect(pilotEconomics.travelerPayout).toBeLessThanOrEqual(1400);
  });

  it("accepts only the four whitelisted parcel categories", () => {
    for (const category of allowedCategories) {
      expect(isWhitelistedCategory(category)).toBe(true);
    }
    expect(isWhitelistedCategory("Cash and jewelry")).toBe(false);
    expect(isWhitelistedCategory("Electronics and batteries")).toBe(false);
  });

  it("releases a demo payout only after inspection and the correct four-digit PIN", () => {
    expect(DEMO_DELIVERY_PIN).toMatch(/^\d{4}$/);
    expect(canReleasePayout(DEMO_DELIVERY_PIN, false)).toBe(false);
    expect(canReleasePayout("0000", true)).toBe(false);
    expect(canReleasePayout(DEMO_DELIVERY_PIN, true)).toBe(true);
  });
});

describe("two-way UAE–India flights", () => {
  it("supports every listed UAE airport and Indian hub in both directions", () => {
    for (const uae of uaeAirports)
      for (const india of destinations) {
        expect(isSupportedFlightRoute(uae.code, india.code)).toBe(true);
        expect(isSupportedFlightRoute(india.code, uae.code)).toBe(true);
      }
    expect(isSupportedFlightRoute("DXB", "AUH")).toBe(false);
    expect(isSupportedFlightRoute("COK", "HYD")).toBe(false);
    expect(isSupportedFlightRoute("XXX", "DXB")).toBe(false);
  });
  it("filters on both endpoints without mixing opposite directions", () => {
    const outbound = { origin: "DXB", destination: "COK", date: "2027-01-08", weight: 10 };
    const inbound = { ...outbound, origin: "COK", destination: "DXB" };
    expect(matchesFlightFilters(inbound, { origin: "COK", destination: "DXB", weight: "10" })).toBe(
      true,
    );
    expect(matchesFlightFilters(outbound, { origin: "COK", destination: "DXB" })).toBe(false);
    expect(matchesFlightFilters(inbound, { date: "2027-01-09" })).toBe(false);
    expect(matchesFlightFilters(inbound, { weight: "5" })).toBe(false);
    expect(matchesFlightFilters(outbound, { origin: "DXB", destination: "COK" })).toBe(true);
  });
});
