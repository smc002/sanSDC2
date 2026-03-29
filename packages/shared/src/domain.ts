export type Faction = "wei" | "shu" | "wu" | "qun";
export type Role = "mighty" | "strategist" | "support";
export type ItemCategory = "normal_good" | "consumable" | "star";
export type PlayerActionType = "moving" | "searching" | "extracting";
export type MatchPhase = "lobby" | "running" | "ended";
export type EncounterStatus = "warning" | "resolved" | "loot_pending";

export interface BookConfig {
  id: string;
  name: string;
  description: string;
  entryCostBracket: 1 | 2 | 3;
  powerBonus: number;
}

export interface GeneralConfig {
  id: string;
  name: string;
  faction: Faction;
  role: Role;
  attack: number;
  speed: number;
  tactic: number;
  skill: string;
}

export interface ItemConfig {
  id: string;
  name: string;
  category: ItemCategory;
  value: number;
  effectText?: string;
}

export interface CityConfig {
  id: string;
  name: string;
  x: number;
  y: number;
  danger: 1 | 2 | 3;
  neighbors: string[];
  isBlackMarket?: boolean;
  isExtractionPoint?: boolean;
  resourcePool: number;
}

export interface PriceCurveConfig {
  loadoutBookCosts: [number, number, number];
  blackMarketBasePrice: number;
  blackMarketGrowth: number;
}

export interface GoodStack {
  itemId: string;
  name: string;
  quantity: number;
  unitValue: number;
}

export interface TacticalItemStack {
  itemId: string;
  name: string;
  quantity: number;
}

export interface GeneralInstance {
  instanceId: string;
  templateId: string;
  name: string;
  faction: Faction;
  role: Role;
  attack: number;
  speed: number;
  tactic: number;
  skill: string;
  stars: number;
  rerollRemaining: number;
  source: "initial" | "star" | "loot";
}

export interface SquadState {
  deployedSlots: Array<GeneralInstance | null>;
  bench: GeneralInstance[];
}

export interface InventoryState {
  normalGoods: GoodStack[];
  tacticalItems: TacticalItemStack[];
  stars: number;
  carriedBookIds: string[];
  capacity: number;
  blackMarketBuys: number;
}

export interface TaskState {
  type: PlayerActionType;
  startedAt: number;
  endsAt?: number;
  nextTickAt?: number;
  targetCityId?: string;
}

export interface SettlementState {
  outcome: "extracted" | "dead" | "quit";
  exportedGold: number;
  droppedBookId?: string | undefined;
  summary: string;
}

export interface PlayerRuntimeState {
  playerId: string;
  name: string;
  health: number;
  maxHealth: number;
  cityId: string;
  action: TaskState | null;
  ambushing: boolean;
  inCombat: boolean;
  escapesRemaining: number;
  alive: boolean;
  squad: SquadState;
  inventory: InventoryState;
  pendingEncounterId?: string | undefined;
  pendingLootEncounterId?: string | undefined;
  settlement?: SettlementState | undefined;
}

export interface CityState {
  cityId: string;
  name: string;
  x: number;
  y: number;
  danger: 1 | 2 | 3;
  neighbors: string[];
  resourcePool: number;
  exhausted: boolean;
  isBlackMarket: boolean;
  isExtractionPoint: boolean;
  occupants: string[];
}

export interface BossPatrolState {
  npcId: string;
  currentCityId: string;
  targetCityId: string;
  nextMoveAt: number;
  path: string[];
}

export interface RoomState {
  matchId: string;
  phase: MatchPhase;
  startedAt: number;
  seed: number;
  bossPatrol: BossPatrolState;
}

export interface EncounterState {
  encounterId: string;
  attackers: string[];
  defenders: string[];
  status: EncounterStatus;
  previewPower: Record<string, number>;
  startedAt: number;
  lootWinnerId?: string | undefined;
  lootLoserId?: string | undefined;
  reason: "city_entry" | "ambush" | "double_ambush" | "boss" | "follow_up";
}

export interface MatchEvent {
  id: string;
  type: string;
  at: number;
  payload: Record<string, unknown>;
}

export interface MatchState {
  room: RoomState;
  cities: Record<string, CityState>;
  players: Record<string, PlayerRuntimeState>;
  encounters: Record<string, EncounterState>;
  events: MatchEvent[];
}

export interface ProfileState {
  playerId: string;
  name: string;
  gold: number;
  ownedBookIds: string[];
  selectedBookIds: string[];
}

export interface LoadoutPreview {
  selectedBookIds: string[];
  entryCost: number;
  remainingGold: number;
}

export interface SearchLootResult {
  goodsAdded?: GoodStack;
  tacticalItem?: TacticalItemStack;
  starDelta?: number;
  cityExhausted?: boolean;
}

export interface StarUseFilter {
  faction?: Faction;
  role?: Role;
}
