const contacts = [
  { country: "India", display: "+91 94941 55510", number: "919494155510" },
  { country: "UAE", display: "+971 58 122 3688", number: "971581223688" },
];

export function ContactInfo() {
  return (
    <address className="text-sm not-italic text-inherit">
      <p className="font-semibold">Contact Siva Prasanth</p>
      <ul className="mt-1 space-y-1">
        {contacts.map((c) => (
          <li key={c.number}>
            {c.country}:{" "}
            <a className="underline" href={`tel:+${c.number}`}>
              {c.display}
            </a>{" "}
            (
            <a className="underline" href={`https://wa.me/${c.number}`} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            )
          </li>
        ))}
      </ul>
    </address>
  );
}
