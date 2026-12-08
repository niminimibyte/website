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
  /**
   * TTOX pickup has ended and can no longer be chosen. This is kept only so that orders
   * placed for pickup during TTOX still read correctly on receipts and the admin page.
   */
  pickup: {
    label: "Pick up at TTOX",
    place: "TTOX",
    where: "Booth B7 in the Vendors' Hall",
  },
} as const;
