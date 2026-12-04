"use client";

import Image from "next/image";
import { business } from "@/lib/business";
import { useCart } from "./cart-context";

/** The "Pick up at TTOX" tick box, shown in the cart and in the checkout order summary. */
export default function PickupCheck({ disabled = false }: { disabled?: boolean }) {
  const { pickup, setPickup } = useCart();
  const P = business.pickup;
  return (
    <label className={`pickup-check${pickup ? " on" : ""}`}>
      <input type="checkbox" checked={pickup} disabled={disabled} onChange={(e) => setPickup(e.target.checked)} />
      <span>
        <strong className="fulfil-brand">Pick up at <Image src={P.logo} alt={P.place} width={383} height={97} className="ttox-logo" /></strong>
        <small>
          {pickup
            ? <>Your numbers are reserved when you pay. Your order will be ready to collect at <b>{P.where}</b>.</>
            : <>Tick this to collect your box at {P.place} instead of having it delivered.</>}
        </small>
      </span>
    </label>
  );
}
