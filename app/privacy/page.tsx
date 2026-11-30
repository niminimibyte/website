import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Privacy policy | Noisy Moves" };

export default function Privacy() {
  const email = <a href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a>;
  return (
    <LegalPage title="Privacy policy">
      <p>
        {business.tradingName} ({business.legalName}, {business.address}) collects only what it needs to get your
        games to you. This page explains what, why, and what you can ask us to do with it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>To deliver your order:</strong> name, email, mobile number and delivery address, plus what you bought and the box numbers.</li>
        <li><strong>If you create an account:</strong> your email address, used to sign you in.</li>
        <li><strong>If you join the mailing list:</strong> your email address.</li>
        <li><strong>Payments:</strong> handled entirely by Razorpay. We receive a payment reference and status, never your card, UPI or bank details.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To process, ship and support your order, and to send order and shipping emails.</li>
        <li>To keep the tax and accounting records the law requires.</li>
        <li>To send launch news, only if you signed up for it. You can unsubscribe any time.</li>
      </ul>
      <p>We don&apos;t sell your data or use it for advertising.</p>

      <h2>Who we share it with</h2>
      <ul>
        <li>Razorpay, to take payment.</li>
        <li>Our courier or shipping partner, to deliver your parcel (name, phone, address).</li>
        <li>Supabase, which stores our order database, and our email-sending service.</li>
        <li>Authorities, only if the law requires it.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Order records are kept for as long as tax law requires (currently up to 8 years). Account and mailing-list
        details are deleted when you ask, or after a long period of inactivity.
      </p>

      <h2>Your rights</h2>
      <p>
        Under India&apos;s Digital Personal Data Protection Act, 2023, you can ask to see the personal data we hold about
        you, correct it, delete it (except records we must keep by law), or withdraw consent for emails. Email {email}{" "}
        and we&apos;ll respond within 30 days.
      </p>

      <h2>Security</h2>
      <p>
        Data is stored with access limited to the shop owner and sent over encrypted connections. If a breach ever
        affects your data, we will tell you and the authorities as the law requires.
      </p>

      <h2>Contact</h2>
      <p>Questions or complaints about privacy: {business.grievanceOfficer}, {email}.</p>
    </LegalPage>
  );
}
