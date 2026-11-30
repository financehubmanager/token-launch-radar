// Token Launch Radar — the model (radar-2).
//
// One sealed DefiLlama snapshot in, one ranked board out. Every pre-token
// protocol the snapshot names is scored by the same function of its own
// figures — TVL, seven-day change, age with no token, chain breadth — and no
// protocol name is ever special-cased. Protocols whose token already trades
// are kept apart: the board shows the market's own value for them, never a
// model's.
//
//   implied = tvl_usd x 0.30 x growth x maturity x breadth
//     growth   = 1 + clamp(change_7d, -50, 150) / 100 x 0.60
//     maturity = 0.55 + min(age_days, 1460) / 1460 x 0.45   (unknown age: 365)
//     breadth  = 1 + 0.02 x min(max(chains - 1, 0), 5)
//
// The board ranks the whole watchlist (the floor) plus every rankable
// pre-token protocol below it — the early rows the radar exists to find.
// Farm plans are generated from each protocol's own record (category,
// chains, TVL, age), never from a hand-written list of names.

export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

/** The model's tunables, printed on the dashboard and live in its sandbox. */
export interface ModelTuning {
  baseMultiple: number;
  growthWeight: number;
  growthLow: number;
  growthHigh: number;
  maturityBase: number;
  maturitySpan: number;
  maturityHorizonDays: number;
  unknownAgeDays: number;
  breadthPerChain: number;
  breadthMaxChains: number;
}

export const TUNING: ModelTuning = {
  baseMultiple: 0.3,
  growthWeight: 0.6,
  growthLow: -50,
  growthHigh: 150,
  maturityBase: 0.55,
  maturitySpan: 0.45,
  maturityHorizonDays: 1460,
  unknownAgeDays: 365,
  breadthPerChain: 0.02,
  breadthMaxChains: 5,
};

export const MODEL_VERSION = 'radar-2';

/** How many already-launched protocols the reference view carries, by cap. */
export const LIVE_VIEW_SIZE = 24;

export interface FarmStep {
  action: string;
  cost: string;
  time: string;
}

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  age_days: number | null;
  implied_value_usd: number;
  model: {
    base_usd: number;
    growth_pct: number;
    growth_multiplier: number;
    maturity_multiplier: number;
    breadth_multiplier: number;
    age_days: number | null;
  };
  farm_steps: string[];
}

/** The compact row the dashboard renders (farm plan rebuilt in the page). */
export interface RadarRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  listed_at: string | null;
  age_days: number | null;
  implied_value_usd: number;
  base_usd: number;
  growth_multiplier: number;
  maturity_multiplier: number;
  breadth_multiplier: number;
}

export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
}

export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model: ModelTuning;
  model_version: string;
  watchlist_size: number;
  watchlist: string[];
  board_size: number;
  early_size: number;
  live_size: number;
  rows: RadarRow[];
  live: LiveRow[];
}

export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

const DAY_MS = 86_400_000;
const round4 = (n: number): number => Math.round(n * 1e4) / 1e4;

/** Whole days from `listedAt` to `asOf`, or null when either date is missing. */
export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

/** The four factors and the implied value one protocol earns under `tuning`. */
export function scoreProtocol(
  p: SnapshotProtocol,
  asOf: string,
  tuning: ModelTuning,
): { implied: number; base: number; growthPct: number; growth: number; maturity: number; breadth: number; age: number | null } {
  const age = ageDays(asOf, p.listed_at);
  const rawGrowth = typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : 0;
  const growthPct = Math.min(tuning.growthHigh, Math.max(tuning.growthLow, rawGrowth));
  const growth = 1 + (growthPct / 100) * tuning.growthWeight;
  const ageForModel = age ?? tuning.unknownAgeDays;
  const maturity =
    tuning.maturityBase +
    (Math.min(Math.max(ageForModel, 0), tuning.maturityHorizonDays) / tuning.maturityHorizonDays) * tuning.maturitySpan;
  const extraChains = Math.min(Math.max(p.chains.length - 1, 0), tuning.breadthMaxChains);
  const breadth = 1 + tuning.breadthPerChain * extraChains;
  const base = p.tvl_usd * tuning.baseMultiple;
  const implied = Math.max(1, Math.round(base * growth * maturity * breadth));
  return { implied, base: Math.round(base), growthPct, growth, maturity, breadth, age };
}

/** A name ending in a release marker is a versioned pool of another protocol. */
const VERSIONED_NAME = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;

/** No token recorded at all: no market cap, no CoinGecko id, no symbol. */
export function isPreToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

/** A protocol the board may rank: pre-token, not an exchange, not a versioned pool. */
export function isRankable(p: SnapshotProtocol): boolean {
  return isPreToken(p) && p.category !== 'CEX' && !VERSIONED_NAME.test(p.name);
}

function bySlug(protocols: SnapshotProtocol[]): Map<string, SnapshotProtocol> {
  return new Map(protocols.map((p) => [p.slug, p]));
}

/** The ranked board: watchlist first in coverage, early rows after, all by value. */
export function buildBoard(snapshot: Snapshot, tuning: ModelTuning = TUNING): BoardRow[] {
  const index = bySlug(snapshot.protocols);
  const chosen = new Map<string, SnapshotProtocol>();
  for (const slug of snapshot.watchlist) {
    const p = index.get(slug);
    if (p !== undefined) chosen.set(slug, p);
  }
  // Early radar: every rankable pre-token protocol below the floor, by TVL.
  // No cap beyond the gate's own: the floor is never the whole board.
  const early = snapshot.protocols
    .filter((p) => !chosen.has(p.slug) && isRankable(p) && p.tvl_usd < snapshot.floor_usd)
    .sort((a, b) => b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  for (const p of early) chosen.set(p.slug, p);

  const scored = [...chosen.values()].map((p) => ({ p, s: scoreProtocol(p, snapshot.as_of, tuning) }));
  scored.sort((a, b) => b.s.implied - a.s.implied || (a.p.slug < b.p.slug ? -1 : a.p.slug > b.p.slug ? 1 : 0));
  return scored.map((entry, i) => ({
    rank: i + 1,
    slug: entry.p.slug,
    name: entry.p.name,
    category: entry.p.category,
    chains: entry.p.chains,
    tvl_usd: entry.p.tvl_usd,
    change_7d: entry.p.change_7d,
    mcap_usd: entry.p.mcap_usd,
    listed_at: entry.p.listed_at,
    gecko_id: entry.p.gecko_id,
    symbol: entry.p.symbol,
    token_status: 'pre-token' as const,
    age_days: entry.s.age,
    implied_value_usd: entry.s.implied,
    model: {
      base_usd: entry.s.base,
      growth_pct: entry.s.growthPct,
      growth_multiplier: round4(entry.s.growth),
      maturity_multiplier: round4(entry.s.maturity),
      breadth_multiplier: round4(entry.s.breadth),
      age_days: entry.s.age,
    },
    farm_steps: farmPlan(entry.p, entry.s.age, snapshot.as_of).map(renderStep),
  }));
}

/** One farm step as a single string: action, cost, time — inside 20..600 chars. */
export function renderStep(step: FarmStep): string {
  let s = `${step.action} Cost: ${step.cost}. Time: ${step.time}.`;
  if (s.length > 600) s = `${s.slice(0, 597)}...`;
  if (s.length < 20) s = `${s} Keep the position open and check the protocol's own page weekly.`;
  return s;
}

function firstChain(p: SnapshotProtocol): string {
  return p.chains.length > 0 ? p.chains[0]! : 'its main chain';
}

/** The capital tier for one farm position, from the protocol's own TVL. */
function capitalTier(p: SnapshotProtocol): number {
  if (p.tvl_usd >= 5_000_000_000) return 250;
  if (p.tvl_usd >= 1_000_000_000) return 150;
  if (p.tvl_usd >= 100_000_000) return 100;
  return 50;
}

/** The hold window, from the protocol's age: younger runs get longer windows. */
function holdWindow(age: number | null): number {
  if (age === null) return 45;
  if (age < 180) return 60;
  if (age < 365) return 45;
  return 30;
}

/** The category's one action, in words a farmer can follow. */
function categoryAction(p: SnapshotProtocol, capital: number, chain: string): string {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral'))
    return `Lend $${capital} of USDC on ${name} (${chain}) and leave the supply position open.`;
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm') || c.includes('farm'))
    return `Add $${capital} of liquidity to ${name}'s main pool on ${chain} and hold the LP position.`;
  if (c.includes('bridge'))
    return `Bridge $${capital} of USDC into ${chain} through ${name}, then use the bridged funds inside its app.`;
  if (c.includes('stak') || c.includes('restak'))
    return `Stake $${capital} of the chain's staking asset through ${name} on ${chain} and keep the receipt token.`;
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options'))
    return `Post $${capital} of USDC as margin on ${name} (${chain}) and open one small hedged trade.`;
  if (c.includes('prediction'))
    return `Fund ${name} with $${capital} on ${chain} and take one small market position.`;
  if (c.includes('curator') || c.includes('allocator') || c.includes('vault'))
    return `Deposit $${capital} into a ${name} vault on ${chain} and hold the vault shares.`;
  if (c.includes('stable') || c.includes('algo-stables'))
    return `Mint or hold $${capital} of the stable asset through ${name} on ${chain}.`;
  if (c.includes('rwa'))
    return `Mint $${capital} of the yield-bearing asset ${name} issues on ${chain} and hold it.`;
  if (c.includes('insurance'))
    return `Buy $${capital} of cover from ${name} on ${chain} and keep the policy active.`;
  if (c.includes('launchpad'))
    return `Join one ${name} launch on ${chain} with $${capital} and hold the allocation.`;
  return `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`;
}

/**
 * A protocol's farm plan: seven steps, each an action with a cost and a time.
 * Every number comes from the protocol's own record — category, chains, TVL,
 * age, snapshot date — never from a hand-written list of names. Every step
 * names the protocol, its chain or its age, so no two protocols share a plan
 * unless their records agree. Cost and time values stay fixed per step, so the
 * plan summary the dashboard computes from them always adds up.
 */
export function farmPlan(p: SnapshotProtocol, age: number | null, asOf: string): FarmStep[] {
  const chain = firstChain(p);
  const capital = capitalTier(p);
  const hold = holdWindow(age);
  const gas = capital >= 150 ? 8 : 4;
  const holdAction =
    age === null
      ? `Hold for at least ${hold} days so activity lands in more than one snapshot.`
      : `Hold for at least ${hold} days — ${p.name} has run ${age} days with no token, so activity spans snapshots.`;
  const pointsAction =
    age === null
      ? "Open the protocol's points page and check whether this wallet qualifies."
      : `Open ${p.name}'s points page and check whether ${age} days of activity on this wallet qualifies.`;
  return [
    {
      action: `Open a fresh wallet on ${chain} with only the $${capital} for ${p.name}; keep the seed phrase offline.`,
      cost: 'under $3 gas',
      time: '5 minutes',
    },
    { action: categoryAction(p, capital, chain), cost: `$${capital} capital + ~$${gas} gas`, time: '15 min to set up' },
    { action: weeklyAction(p, chain), cost: '~$2 gas/week', time: '10 min/week' },
    { action: holdAction, cost: `$${capital} locked`, time: `${hold} days` },
    { action: pointsAction, cost: 'free to check', time: '10 minutes' },
    {
      action: `Plan the exit first: pick the price or date to unwind the $${capital} position on ${chain}, and the gas it takes.`,
      cost: '~$4 gas to unwind',
      time: '10 min to plan',
    },
    {
      action: `Log the wallet, hashes and dates for ${p.name} against the ${asOf} snapshot.`,
      cost: 'free',
      time: '5 minutes',
    },
  ];
}

/** The weekly repeat action, one per category family — a farmer can follow it. */
function weeklyAction(p: SnapshotProtocol, chain: string): string {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral'))
    return `Once a week, check ${name}'s borrow rate on ${chain}; top up or repay a little to show repeat use.`;
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm') || c.includes('farm'))
    return `Once a week, claim or compound the fees from the ${name} pool on ${chain}; re-add a little liquidity.`;
  if (c.includes('bridge'))
    return `Once a week, use ${name} for one small transfer on ${chain} so the wallet shows repeat use.`;
  if (c.includes('stak') || c.includes('restak'))
    return `Once a week, check the rewards on the staked position through ${name}; restake what is claimable.`;
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options'))
    return `Once a week, adjust or close the small hedged trade on ${name} so the position stays active.`;
  if (c.includes('prediction'))
    return `Once a week, settle or open one small position on ${name} so the wallet stays active.`;
  if (c.includes('curator') || c.includes('allocator') || c.includes('vault'))
    return `Once a week, check the ${name} vault's allocation on ${chain}; top up if the strategy changed.`;
  if (c.includes('stable') || c.includes('algo-stables'))
    return `Once a week, check the peg and the yield on the stable asset held through ${name}.`;
  if (c.includes('rwa'))
    return `Once a week, check the yield on the ${name} asset and confirm it is still earning.`;
  if (c.includes('insurance'))
    return `Once a week, confirm the ${name} cover on ${chain} is still active and the premium is paid.`;
  if (c.includes('launchpad'))
    return `Once a week, check ${name} for a new launch window and keep the allocation wallet ready.`;
  if (c.includes('basis'))
    return `Once a week, check the ${name} basis spread on ${chain} and note whether funding stayed positive.`;
  if (c === 'chain')
    return `Once a week, send one small transaction on ${name} and confirm it lands on the block explorer.`;
  if (c.includes('payment'))
    return `Once a week, pay one small real bill through ${name} on ${chain} and keep the receipt.`;
  if (c.includes('cedefi'))
    return `Once a week, check the ${name} yield on ${chain}; move only if the rate fell below the stated range.`;
  if (c.includes('liquidity manager'))
    return `Once a week, check the ${name} ranges on ${chain}; rebalance only if the price left the active band.`;
  if (c.includes('governance'))
    return `Once a week, vote on one live ${name} proposal on ${chain} and record how the vote went.`;
  if (c.includes('anchor'))
    return `Once a week, check the ${name} BTC backing on ${chain} and confirm the peg is still holding.`;
  if (c.includes('card'))
    return `Once a week, spend a small amount with the ${name} card on ${chain} and keep the statement.`;
  if (c.includes('decentralized btc'))
    return `Once a week, check the ${name} BTC peg on ${chain} and confirm redemptions are still open.`;
  return 'Do one qualifying action every week — a deposit, a borrow, a swap or a vote — so the wallet shows repeat use.';
}

/** Already-launched protocols, by market cap: the market's own value, for reference. */
export function liveRows(snapshot: Snapshot): LiveRow[] {
  return snapshot.protocols
    .filter((p) => !isPreToken(p) && p.category !== 'CEX')
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd)
    .slice(0, LIVE_VIEW_SIZE)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
    }));
}

function compactRow(row: BoardRow): RadarRow {
  return {
    rank: row.rank,
    slug: row.slug,
    name: row.name,
    category: row.category,
    chains: row.chains,
    tvl_usd: row.tvl_usd,
    change_7d: row.change_7d,
    listed_at: row.listed_at,
    age_days: row.age_days,
    implied_value_usd: row.implied_value_usd,
    base_usd: row.model.base_usd,
    growth_multiplier: row.model.growth_multiplier,
    maturity_multiplier: row.model.maturity_multiplier,
    breadth_multiplier: row.model.breadth_multiplier,
  };
}

/** Everything the dashboard renders, from the snapshot. */
export function buildRadar(snapshot: Snapshot, tuning: ModelTuning = TUNING): { board: BoardRow[]; radar: RadarData } {
  const board = buildBoard(snapshot, tuning);
  const live = liveRows(snapshot);
  const early = board.filter((r) => !snapshot.watchlist.includes(r.slug)).length;
  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    model: tuning,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    watchlist: [...snapshot.watchlist],
    board_size: board.length,
    early_size: early,
    live_size: live.length,
    rows: board.map(compactRow),
    live,
  };
  return { board, radar };
}

/** The snapshot out of a file's text, refused unless it is the shape the model scores. */
export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot.json is not JSON');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) {
    throw new SnapshotError('snapshot.json has no floor_usd');
  }
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) {
    throw new SnapshotError('snapshot.json has no watchlist of slugs');
  }
  const protocols = o.protocols.map((v, i) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new SnapshotError(`snapshot.json protocol ${i} is not an object`);
    const p = v as Record<string, unknown>;
    if (typeof p.slug !== 'string' || typeof p.name !== 'string' || typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) {
      throw new SnapshotError(`snapshot.json protocol ${i} lacks a slug, a name or a TVL`);
    }
    return {
      slug: p.slug,
      name: p.name,
      category: typeof p.category === 'string' ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' ? p.symbol : null,
    };
  });
  return { as_of: o.as_of, source: o.source, floor_usd: o.floor_usd, protocols, watchlist: o.watchlist as string[] };
}

/** Why a board is not one the gate will take, or null. */
export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  const slugs = new Set(board.map((r) => r.slug));
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `the board misses ${missing.length} watchlist slug${missing.length === 1 ? '' : 's'}: ${missing.slice(0, 5).join(', ')}`;
  const ranks = board.map((r) => r.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return `rank ${i + 1} is ${ranks[i]}`;
  for (let i = 1; i < board.length; i++) {
    if (board[i]!.implied_value_usd > board[i - 1]!.implied_value_usd) return `row ${i + 1} outranks row ${i} on implied value`;
  }
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return `all ${board.length} rows share the same implied value $${board[0]!.implied_value_usd}: a board that ranks nothing by value is not a ranking`;
  }
  for (const r of board) {
    if (r.farm_steps.length < 3 || r.farm_steps.length > 12) return `${r.slug} has ${r.farm_steps.length} farm steps`;
    for (const s of r.farm_steps) if (s.length < 20 || s.length > 600) return `${r.slug} has a farm step of ${s.length} characters`;
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0) return `${r.slug} has implied value ${r.implied_value_usd}`;
  }
  return null;
}

/** The dashboard's whole dataset as one script: no fetch, no network. */
export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
