"use client";

import { useEffect, useState } from "react";
import { isBackendConfigured, supabase } from "./supabase";

import type { GameId } from "@/app/products";

export type Game = GameId;
export type BoxStatus = "available" | "held" | "sold_online" | "sold_in_person";
export type Box = { game: Game; number: number; status: BoxStatus; held_until: string | null };

import { BOX_COUNTS } from "./edition";
export { BOX_COUNTS };

export function isFree(box: Pick<Box, "status" | "held_until">): boolean {
  return box.status === "available" || (box.status === "held" && !!box.held_until && new Date(box.held_until) < new Date());
}

/** One-off read of the numbers that can't be bought right now. */
export async function getTakenNumbers(game: Game): Promise<number[]> {
  if (!isBackendConfigured()) return [];
  const { data, error } = await supabase().from("boxes").select("game, number, status, held_until").eq("game", game);
  if (error) throw error;
  return (data as Box[]).filter((b) => !isFree(b)).map((b) => b.number);
}

let channelSeq = 0;

/** Live list of all boxes for the given games; updates as soon as anything changes. */
export function useBoxes(games: Game[] = ["blurt", "blue"]) {
  const [boxes, setBoxes] = useState<Box[] | null>(() => (isBackendConfigured() ? null : []));
  const [error, setError] = useState<string | null>(null);
  const key = games.join(",");

  useEffect(() => {
    if (!isBackendConfigured()) return;
    const db = supabase();
    let alive = true;

    const load = async () => {
      const { data, error } = await db.from("boxes").select("game, number, status, held_until").in("game", key.split(",")).order("number");
      if (!alive) return;
      if (error) setError(error.message); else setBoxes(data as Box[]);
    };
    load();

    const channel = db
      // Each hook gets its own channel: two on one page (picker and counter) can't share a name.
      .channel(`boxes-${key}-${++channelSeq}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "boxes" }, (payload) => {
        const next = payload.new as Box;
        setBoxes((prev) => prev?.map((b) => (b.game === next.game && b.number === next.number ? next : b)) ?? prev);
      })
      .subscribe((status) => { if (status === "SUBSCRIBED") load(); });

    // Holds run out on a clock, so re-render every 30 seconds to reflect that.
    const tick = setInterval(() => setBoxes((prev) => (prev ? [...prev] : prev)), 30_000);
    return () => { alive = false; clearInterval(tick); db.removeChannel(channel); };
  }, [key]);

  return { boxes, error };
}

/** Live taken numbers for each of the given games, for the shop's number picker. */
export function useTakenNumbers(games: Game[]): { taken: Record<Game, Set<number>>; loading: boolean } {
  const { boxes } = useBoxes(games);
  const taken: Record<Game, Set<number>> = { blurt: new Set(), blue: new Set() };
  // Rows above the edition size are reserved ahead of a later release (like No. 123); they
  // aren't on sale yet, so leave them out or the shop's "left" count comes up short.
  boxes?.forEach((b) => { if (b.number <= BOX_COUNTS[b.game] && !isFree(b)) taken[b.game].add(b.number); });
  // A number with no row in the database can't be bought yet (for example before the
  // edition migration has run), so treat it as taken rather than offering it.
  if (boxes) {
    for (const g of games) {
      const have = new Set(boxes.filter((b) => b.game === g).map((b) => b.number));
      for (let n = 1; n <= BOX_COUNTS[g]; n++) if (!have.has(n)) taken[g].add(n);
    }
  }
  return { taken, loading: boxes === null };
}
