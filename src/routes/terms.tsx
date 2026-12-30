import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  component: () => (
    <LegalPage
      title="Terms of use"
      sections={[
        ["The pilot", "CarryBridge is a pilot. Submitting a form does not create a booking or collect payment, and no match is guaranteed."],
        ["Who can join", "You must be at least 18 and give accurate information about yourself, your flight and your items."],
        ["Allowed items", "Send only items allowed by the Safety and item policy. Cash, gold, jewellery, electronics, batteries, medicines, liquids, powders and uninspected sealed boxes are banned."],
        ["Inspection", "Every parcel is opened and inspected before handoff. A traveller may refuse any item."],
        ["Laws and customs", "You are responsible for following airline rules and the customs and import laws of the UAE and India."],
        ["Contact", "Questions go to Siva Prasanth: +91 94941 55510 or +971 58 122 3688."],
      ]}
    />
  ),
});
