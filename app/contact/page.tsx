import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { business } from "@/lib/business";
import { INSTAGRAM } from "@/app/insta-link";

export const metadata: Metadata = { title: "Contact | Noisy Moves" };

export default function Contact() {
  return (
    <LegalPage title="Contact us">
      <p>
        Questions about an order, a damaged box, or the games themselves? Email{" "}
        <a href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a>. We reply within 48 hours,
        usually much sooner.
      </p>
      <p>
        For shops, distributors and collaborations:{" "}
        <a href={`mailto:${business.businessEmail}`}>{business.businessEmail}</a>.
      </p>
      <p>
        On Instagram: <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@noisymoves</a>.
      </p>

      <h2>Business details</h2>
      <ul>
        <li>{business.tradingName} is run by {business.legalName}, {business.structure}.</li>
        <li>Address: {business.address}</li>
        {business.gstin && <li>GSTIN: {business.gstin}</li>}
      </ul>

      <h2>Grievance officer</h2>
      <p>
        If something has gone wrong and you want to raise a formal complaint, write to our grievance officer,{" "}
        {business.grievanceOfficer}, at <a href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a> with
        your order number. We acknowledge every complaint within 48 hours, send you a copy of it with a reference
        number, and aim to resolve it within one month. You can also contact the National Consumer Helpline on 1915
        or at consumerhelpline.gov.in.
      </p>
    </LegalPage>
  );
}
