import { business } from "@/lib/business";
import { billingLine2, isPickupOrder } from "@/lib/pickup";
import { longDate, statusLabel, type Order } from "@/lib/orders";
import { gameNames, getProduct, type GameId } from "../products";

/** The built-in PDF fonts have no rupee sign, so amounts use "Rs." in the file. */
const rs = (paise: number) => "Rs. " + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** Builds the receipt as a real PDF in the browser and saves it straight to the device. */
export async function downloadReceipt(order: Order) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = M + 10;

  const text = (s: string, x: number, size = 10, style: "normal" | "bold" = "normal", align: "left" | "right" = "left") => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.text(s, x, y, { align });
  };
  const rule = (w = 0.6) => { doc.setLineWidth(w); doc.line(M, y, W - M, y); };

  // Header: business on the left, receipt details on the right.
  text(business.tradingName, M, 20, "bold");
  text("Receipt", W - M, 20, "bold", "right");
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const left = [`${business.legalName} (${business.structure})`, ...doc.splitTextToSize(business.address, 240), business.supportEmail];
  if (business.gstin) left.push(`GSTIN ${business.gstin}`);
  const right: [string, string][] = [
    ["Order", `#${order.order_number}`],
    ["Date", longDate(order.paid_at ?? order.created_at)],
    ["Status", statusLabel[order.status] ?? order.status],
  ];
  if (order.gateway_payment_id) right.push(["Payment ID", order.gateway_payment_id]);
  const top = y;
  left.forEach((l: string) => { text(l, M, 9); y += 13; });
  const leftEnd = y;
  y = top;
  right.forEach(([k, v]) => { text(k, W - M - 170, 9, "bold"); text(v, W - M, 9, "normal", "right"); y += 13; });
  y = Math.max(leftEnd, y) + 14;
  rule();
  y += 22;

  // Billed and shipped to.
  text(isPickupOrder(order) ? "BILLED TO" : "BILLED AND SHIPPED TO", M, 8, "bold");
  y += 15;
  [
    order.customer_name,
    order.address_line1 + (billingLine2(order) ? `, ${billingLine2(order)}` : ""),
    `${order.city}, ${order.state} ${order.pincode}`,
    `${order.customer_phone} · ${order.customer_email}`,
  ].forEach((l) => { text(l, M, 10); y += 14; });
  if (isPickupOrder(order)) {
    y += 6;
    text(business.pickup.label.toUpperCase(), M, 8, "bold"); y += 14;
    text(`Ready to collect at ${business.pickup.where}`, M, 10); y += 14;
  }
  y += 14;

  // Items.
  const cNum = M + 230, cAmt = W - M;
  text("Item", M, 9, "bold"); text("Box number", cNum, 9, "bold"); text("Amount", cAmt, 9, "bold", "right");
  y += 8; rule(1); y += 16;
  order.order_items.forEach((i) => {
    const name = `${getProduct(i.product_id)?.name ?? i.product_id} (launch edition)`;
    const nums = (Object.entries(i.box_numbers) as [GameId, number][]).map(([g, n]) => `${gameNames[g]} No. ${n}`);
    const nameLines: string[] = doc.splitTextToSize(name, 215);
    const lines = Math.max(nameLines.length, nums.length);
    nameLines.forEach((l, k) => { y += k ? 13 : 0; text(l, M, 10); });
    y -= (nameLines.length - 1) * 13;
    nums.forEach((l, k) => { y += k ? 13 : 0; text(l, cNum, 10); });
    y -= (nums.length - 1) * 13;
    text(rs(i.price_paise), cAmt, 10, "normal", "right");
    y += lines * 13 + 6;
    doc.setDrawColor(210); rule(0.4); doc.setDrawColor(0);
    y += 16;
  });
  text(isPickupOrder(order) ? "Pickup" : "Delivery", M, 10); text("Free", cAmt, 10, "normal", "right");
  y += 8; rule(1); y += 18;
  text("Total paid", M, 12, "bold"); text(rs(order.total_paise), cAmt, 12, "bold", "right");
  y += 36;

  doc.setTextColor(90);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.splitTextToSize(
    `Paid online via Razorpay. Prices include all taxes. Questions? Email ${business.supportEmail} with your order number.`,
    W - M * 2,
  ).forEach((l: string) => { text(l, M, 9); y += 12; });

  doc.save(`noisy-moves-receipt-${order.order_number}.pdf`);
}
