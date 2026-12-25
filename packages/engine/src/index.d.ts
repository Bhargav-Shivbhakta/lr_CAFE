// Types for the shared engines (engine/*.js). Hand-written; keep in step with the engines.
export interface Reward { id: string; points: number; label: string; short?: string; icon?: string; off?: number; cats?: string[]; items?: string[]; max?: number; needs?: string }
export interface Tier { id: 'copper' | 'brass' | 'gold' | string; name: string; min: number; times: number; keep?: string; perks: string[] }
export interface Bonus { id: string; label: string; detail: string; from?: string; times?: number; points?: number }
export interface CheckoutConfig {
  taxRate: number; pointsPerDollar: number; deliveryFee: number; tipPresets?: number[];
  rewards: Reward[]; tiers?: Tier[]; bonuses?: Bonus[]; promos?: Record<string, unknown> | unknown[]; programName?: string; [k: string]: unknown;
}
export interface QuoteLine { id: string; cat?: string; name: string; unit: number; qty: number }
export interface QuoteNote { field: string; text: string }
export interface Quote { subtotal: number; discount: number; food: number; fee: number; tax: number; tip: number; total: number; earn: number; times: number; reward: Reward | null; promo: { code: string } | null; notes: QuoteNote[] }
export interface QuoteInput { lines: QuoteLine[]; cfg: CheckoutConfig; ful?: 'pickup' | 'dine' | 'delivery'; tip?: { pct?: number; amt?: number } | null; reward?: string | null; promo?: string; points?: number; firstOrder?: boolean; times?: number }
export interface Slot { at: Date; day: number; time: string }
export interface Problem { kind: string; id?: string; text: string; fix?: string }
export const Checkout: {
  quote(i: QuoteInput): Quote;
  slots(i: { now: Date; hours: Record<string, [string, string] | null>; prepMin: number; step?: number; days?: number }): Slot[];
  check(i: { lines: QuoteLine[]; at: Date; availAt: (id: string, at: Date) => { ok: boolean; why?: string; text?: string }; openAt: (at: Date) => boolean }): Problem[];
  r2(x: number): number;
};
export interface OptionGroup { id?: string; req?: boolean; def?: unknown; [k: string]: unknown }
export type BagPlan = { do: 'sheet'; why: 'unavailable' | 'choose' | 'offer' } | { do: 'add'; why: 'usual' | 'plain'; choices: Record<string, unknown> };
export const Bag: { plan(i: { available: boolean; groups: OptionGroup[]; pairs: unknown[]; saved?: Record<string, unknown> | null }): BagPlan; lineKey(...a: unknown[]): string };
export interface Address { street?: string; zip?: string; kind?: string; unit?: string; building?: string; gate?: string; notes?: string; phone?: string; drop?: string; none?: Record<string, boolean>; label?: string }
export const Delivery: { check(a: Address, cafeLL: [number, number], maxMi: number): QuoteNote[]; short(a: Address): string; miles(a: [number, number], b: [number, number]): number; dropName(k: string): string; ZIPS: Record<string, [number, number]>; KINDS: string[]; DROPS: [string, string][] };
export interface Ladder extends Reward { ready: boolean; need: number }
export const Rewards: {
  ladder(points: number, cfg: CheckoutConfig): Ladder[];
  next(points: number, cfg: CheckoutConfig): { reward: Reward | null; need: number; pct: number };
  bonusNow(at: Date, cfg: CheckoutConfig): Bonus | null;
  nudge(i: { points: number; earn: number; cfg: CheckoutConfig; times?: number }): { kind: 'unlock' | 'close'; reward: Reward; text: string; gap?: number; dollars?: number } | null;
  birthday(bday: string | undefined, at: Date): { ready: boolean; daysLeft?: number } | null;
  tier(yearPts: number, cfg: CheckoutConfig): { tier: Tier; next: Tier | null; need: number; pct: number; all: Tier[]; index: number };
  yearPoints(log: { d: string; p: number }[], at: Date): number;
};
