// One place for the business details that appear on legal pages and invoices.
export const business = {
  tradingName: "Noisy Moves",
  legalName: "Nimisha Kamal Modi",
  structure: "sole proprietor",
  address: "B701 Dhaivat Tower, Kalpanagri, Mulund, Mumbai 400080, Maharashtra, India",
  supportEmail: "help@noisymoves.com",
  businessEmail: "nimisha@noisymoves.com",
  gstin: "", // add when ready; shown on invoices and the contact page
  grievanceOfficer: "Nimisha Kamal Modi",
  lastUpdated: "30 November 2026",
  dispatchDays: "2 working days",
  deliveryDays: "3 to 7 working days",
  /** Buyers can reserve online and collect at TTOX; the order keeps their billing address (see lib/pickup.ts). */
  pickup: {
    label: "Pick up at TTOX",
    place: "TTOX",
    logo: "/brand/ttox.svg",
    where: "Booth B7 in the Vendors' Hall",
  },
} as const;
