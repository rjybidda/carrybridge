# Carrybridge Flight Friends

Build a modern, high-trust web application called "CarryBridge" (or "BagShare") for a peer-to-peer baggage-space sharing and parcel handoff platform connecting travelers with available luggage allowance and senders looking to send pre-approved, whitelisted items.

PRIMARY LAUNCH FOCUS (ACTIVE):
- Flights first: Abu Dhabi (AUH) to major Indian hubs (such as Kochi, Hyderabad, Chennai, Bengaluru, Mumbai, Delhi, Vijayawada/Visakhapatnam).
- Support two clear user paths:
  1. "Send a Parcel" (Sender flow): Enter origin/destination, travel date window, weight tier (5kg / 10kg), item category from a strict whitelist, declared item value, and item photo upload.
  2. "List Extra Baggage" (Traveler flow): Enter flight route, departure date, available weight (e.g., 10kg), destination airport arrival window, and expected payout (e.g., ₹1,200–₹1,400 per 10kg).

FUTURE CORRIDORS (SCAFFOLDED FOR PHASE 2):
- Include a top/search mode switcher for "Flights (Active)", "Trains — RJY to BZA (Coming Soon)", and "Buses (Coming Soon)".
- Clicking "Trains" or "Buses" should show a clean preview card explaining the upcoming short-haul corridor (such as Rajahmundry to Vijayawada train handoffs) and an email/WhatsApp waitlist capture rather than fake live train/bus booking.

CORE WORKFLOW & TRUST RULES TO REFLECT IN THE UI:
- Whitelisted Items Only: Clearly show Allowed items (factory-sealed snacks/dates/chocolates, personal clothes/footwear in non-commercial quantities, sealed toiletries with receipt) and Strictly Banned items (cash, gold/jewelry, electronics/lithium batteries, medicines, liquids/powders, sealed/uninspected boxes).
- Escrow & 4-Digit Delivery PIN Lifecycle: Show how a booking moves through clear states:
  1. Item & Route Match Approved by Both Parties
  2. Payment Held in Escrow (e.g., ₹2,000 per 10kg flight tier)
  3. Open-Box Inspection & Tamper-Evident Bag Seal
  4. Recipient 4-Digit PIN Verified at Arrival + WhatsApp Confirmation -> Traveler Payout Triggered
- Include a WhatsApp Bot & Support handoff banner explaining how recipients/senders confirm delivery via WhatsApp or customer support to release payouts quickly.

PAGES / SECTIONS TO INCLUDE:
1. Landing Page: Hero with route search ("From Abu Dhabi" -> "To India", date, weight tier), live sample traveler/parcel match cards, 4-step Escrow + PIN safety flow, Whitelist vs. Banned items comparison, and a transparent Unit Economics / Pricing breakdown card.
2. Browse & Match Board: Filterable list of available flight travelers and open sender requests with transparent weight, route, date, and payout/fee display.
3. Booking & Escrow Tracker Drawer/Modal: Interactive step-by-step status tracker showing Escrow status, generated 4-digit delivery PIN, item checklist approval, and "Confirm Delivery via WhatsApp / Support" action.
4. Safety, Whitelist & FAQ Page/Section: Clear explanation of open-box inspection, traveler right to approve/decline items, and pilot disclaimer (pre-validated items only; no commercial cargo or restricted goods).

DESIGN & UX DIRECTION:
- Clean, trustworthy fintech/logistics aesthetic (crisp light background, deep navy/slate primary text, emerald/teal for verified/escrow states, warm amber for warnings/banned items).
- Mobile-first responsive layout with clear cards, badges, and step indicators—avoid clutter or gimmicky animations.
- Use realistic placeholder data for Abu Dhabi to India flights and clearly label it as pilot preview data where appropriate.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://carrybridge-flight-friends.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fcfc71d3-7da7-4843-b1a5-ec340f5b7665).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
