"use client";

import { supabase } from "./supabase";
import type { GameId } from "@/app/products";

export type OrderItem = { product_id: string; price_paise: number; box_numbers: Partial<Record<GameId, number>> };
export type Order = {
  id: string;
  order_number: number;
  created_at: string;
  paid_at: string | null;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  total_paise: number;
  gateway_payment_id: string | null;
  tracking_url: string | null;
  order_items: OrderItem[];
};

const COLUMNS =
  "id, order_number, created_at, paid_at, status, customer_name, customer_email, customer_phone, address_line1, address_line2, city, state, pincode, total_paise, gateway_payment_id, tracking_url, order_items(product_id, price_paise, box_numbers)";

/** The signed-in buyer's own orders (Row Level Security only returns theirs). */
export async function myOrders(): Promise<Order[]> {
  const { data, error } = await supabase().from("orders").select(COLUMNS)
    .not("status", "in", "(pending_payment,expired,cancelled)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as unknown as Order[];
}

export async function getOrder(orderNumber: number): Promise<Order | null> {
  const { data, error } = await supabase().from("orders").select(COLUMNS).eq("order_number", orderNumber).maybeSingle();
  if (error) throw error;
  return data as unknown as Order | null;
}

export const statusLabel: Record<string, string> = {
  paid: "Paid, getting ready",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  needs_refund: "Paid, we'll be in touch",
  refunded: "Refunded",
  cancelled: "Cancelled",
  pending_payment: "Waiting for payment",
  expired: "Not paid",
};

export const inr = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const longDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
