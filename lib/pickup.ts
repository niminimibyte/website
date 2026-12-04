import { business } from "./business";

type Addr = { address_line1: string; address_line2?: string | null };

/**
 * Pickup orders keep the buyer's billing address and carry "Pick up at TTOX" at the start of
 * address_line2, so no database change is needed to tell them apart.
 */
export const pickupLine2 = (line2?: string | null) =>
  line2 && line2.trim() ? `${business.pickup.label} · ${line2.trim()}` : business.pickup.label;

export const isPickupOrder = (o: Addr) =>
  o.address_line1 === business.pickup.label || (o.address_line2 ?? "").startsWith(business.pickup.label);

/** The buyer's own second address line, without the pickup marker. */
export const billingLine2 = (o: Addr) => {
  const l2 = o.address_line2 ?? "";
  if (!l2.startsWith(business.pickup.label)) return l2;
  return l2.slice(business.pickup.label.length).replace(/^\s*·\s*/, "");
};
