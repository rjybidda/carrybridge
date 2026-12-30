import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  component: () => (
    <LegalPage
      title="Privacy notice"
      sections={[
        ["What we collect", "Your name, email, mobile number and password sign-in details, plus the flight, parcel, contact and photo details you submit."],
        ["Why", "To run your account, review submissions and contact you about them."],
        ["Who handles it", "The pilot team and the service providers that host the app and send its messages."],
        ["Your choices", "You can ask to see, correct or delete your information by contacting Siva Prasanth: +91 94941 55510 or +971 58 122 3688."],
      ]}
    />
  ),
});
