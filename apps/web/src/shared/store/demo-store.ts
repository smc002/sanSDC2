"use client";

import { BOOKS, CITIES, DEMO_START_CITY_ID, GENERALS } from "@sdc/content";
import type { EncounterState, MatchState, PlayerRuntimeState, ProfileState } from "@sdc/shared";
import {
  addGeneralToSquad,
  calculateBlackMarketStarPrice,
  calculateLoadoutEntryCost,
  instantiateGeneral,
  resolveSearchLoot,
  totalGoodsValue
} from "@sdc/shared";
import { create } from "zustand";

const viewerId = "demo-player";
const rivalId = "demo-rival";

function createInitialMatch(): MatchState {
  return {
    room: {
      matchId: "demo-room-local",
      phase: "running",
      startedAt: Date.now(),
      seed: 1024,
      bossPatrol: {
        npcId: "boss-dong-zhuo",
        currentCityId: "chang_an",
        targetCityId: "luoyang",
        nextMoveAt: Date.now() + 12000,
        path: ["chang_an", "luoyang", "xu_chang", "shouchun", "jianye", "jiangling", "hanzhong"]
      }
    },
    cities: Object.fromEntries(
      CITIES.map((city) => [
        city.id,
        {
          cityId: city.id,
          name: city.name,
          x: city.x,
          y: city.y,
          danger: city.danger,
          neighbors: city.neighbors,
          resourcePool: city.resourcePool,
          exhausted: false,
          isBlackMarket: Boolean(city.isBlackMarket),
          isExtractionPoint: Boolean(city.isExtractionPoint),
          occupants: city.id === DEMO_START_CITY_ID ? [viewerId] : city.id === "xu_chang" ? [rivalId] : []
        }
      ])
    ),
    players: {
      [viewerId]: {
        playerId: viewerId,
        name: "主公",
        health: 100,
        maxHealth: 100,
        cityId: DEMO_START_CITY_ID,
        action: null,
        ambushing: false,
        inCombat: false,
        escapesRemaining: 2,
        alive: true,
        squad: {
          deployedSlots: [
            instantiateGeneral(GENERALS[0]!, "initial", 1),
            instantiateGeneral(GENERALS[4]!, "initial", 2),
            instantiateGeneral(GENERALS[7]!, "initial", 3),
            null,
            null
          ],
          bench: []
        },
        inventory: {
          normalGoods: [],
          tacticalItems: [{ itemId: "healing_potion", name: "血瓶", quantity: 1 }],
          stars: 1,
          carriedBookIds: [],
          capacity: 10,
          blackMarketBuys: 0
        }
      },
      [rivalId]: {
        playerId: rivalId,
        name: "敌对军阀",
        health: 100,
        maxHealth: 100,
        cityId: "xu_chang",
        action: null,
        ambushing: false,
        inCombat: false,
        escapesRemaining: 2,
        alive: true,
        squad: {
          deployedSlots: [
            instantiateGeneral(GENERALS[9]!, "initial", 10),
            instantiateGeneral(GENERALS[10]!, "initial", 11),
            instantiateGeneral(GENERALS[11]!, "initial", 12),
            null,
            null
          ],
          bench: []
        },
        inventory: {
          normalGoods: [{ itemId: "jade", name: "和田玉", quantity: 2, unitValue: 90 }],
          tacticalItems: [],
          stars: 0,
          carriedBookIds: [BOOKS[3]!.id],
          capacity: 10,
          blackMarketBuys: 0
        }
      }
    },
    encounters: {},
    events: []
  };
}

function createInitialProfile(): ProfileState {
  return {
    playerId: viewerId,
    name: "主公",
    gold: 1200,
    ownedBookIds: BOOKS.map((book) => book.id),
    selectedBookIds: []
  };
}

function resolveEncounter(match: MatchState, encounter: EncounterState) {
  const attacker = match.players[encounter.attackers[0]!]!;
  const defender = match.players[encounter.defenders[0]!]!;
  const attackerPower = encounter.previewPower[attacker.playerId] ?? 0;
  const defenderPower = encounter.previewPower[defender.playerId] ?? 0;
  const winner = attackerPower >= defenderPower ? attacker : defender;
  const loser = winner.playerId === attacker.playerId ? defender : attacker;

  winner.health = Math.max(18, winner.health - 15);
  loser.health = Math.max(0, loser.health - 55);
  encounter.status = "loot_pending";
  encounter.lootWinnerId = winner.playerId;
  encounter.lootLoserId = loser.playerId;
  winner.pendingLootEncounterId = encounter.encounterId;
  loser.pendingEncounterId = undefined;

  if (loser.health <= 0) {
    const droppedBook = loser.inventory.carriedBookIds[0];
    loser.alive = false;
    loser.inventory.normalGoods = [];
    loser.squad = { deployedSlots: [null, null, null, null, null], bench: [] };
    if (droppedBook) {
      winner.inventory.carriedBookIds = [...new Set([...winner.inventory.carriedBookIds, droppedBook])];
      loser.inventory.carriedBookIds = loser.inventory.carriedBookIds.filter((id) => id !== droppedBook);
    }
  }
}

type DemoStore = {
  profile: ProfileState;
  match: MatchState;
  viewerId: string;
  logs: string[];
  toggleBook: (bookId: string) => void;
  commitLoadout: () => void;
  moveToCity: (targetCityId: string) => void;
  startSearch: () => void;
  toggleAmbush: () => void;
  useStar: () => void;
  buyStar: () => void;
  startExtraction: () => void;
  chooseLoot: (choice: "general" | "goods") => void;
  useHealingPotion: () => void;
};

export const useDemoStore = create<DemoStore>((set, get) => ({
  profile: createInitialProfile(),
  match: createInitialMatch(),
  viewerId,
  logs: ["Demo 已初始化，当前为本地交互态。"],
  toggleBook: (bookId) =>
    set((state) => {
      const exists = state.profile.selectedBookIds.includes(bookId);
      const selectedBookIds = exists
        ? state.profile.selectedBookIds.filter((id) => id !== bookId)
        : state.profile.selectedBookIds.length < 3
          ? [...state.profile.selectedBookIds, bookId]
          : state.profile.selectedBookIds;
      return {
        profile: { ...state.profile, selectedBookIds },
        logs: [`兵书配置已更新，当前入局费用 ${calculateLoadoutEntryCost(selectedBookIds)} 金币。`, ...state.logs].slice(0, 8)
      };
    }),
  commitLoadout: () =>
    set((state) => {
      const cost = calculateLoadoutEntryCost(state.profile.selectedBookIds);
      const player = state.match.players[state.viewerId]!;
      return {
        profile: { ...state.profile, gold: Math.max(0, state.profile.gold - cost) },
        match: {
          ...state.match,
          players: {
            ...state.match.players,
            [state.viewerId]: {
              ...player,
              inventory: { ...player.inventory, carriedBookIds: [...state.profile.selectedBookIds] }
            }
          }
        },
        logs: [`完成战备，已携带 ${state.profile.selectedBookIds.length} 本兵书入局。`, ...state.logs].slice(0, 8)
      };
    }),
  moveToCity: (targetCityId) =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const currentCity = match.cities[player.cityId]!;
      if (!currentCity.neighbors.includes(targetCityId)) {
        return state;
      }
      currentCity.occupants = currentCity.occupants.filter((id) => id !== state.viewerId);
      match.cities[targetCityId]!.occupants.push(state.viewerId);
      player.cityId = targetCityId;
      player.ambushing = false;

      const targetCity = match.cities[targetCityId]!;
      const rival = targetCity.occupants.find((id) => id !== state.viewerId && match.players[id]?.alive);
      if (rival) {
        const encounterId = `local-enc-${Date.now()}`;
        match.encounters[encounterId] = {
          encounterId,
          attackers: [state.viewerId],
          defenders: [rival],
          status: "warning",
          previewPower: {
            [state.viewerId]: 520,
            [rival]: 500
          },
          startedAt: Date.now(),
          reason: "city_entry"
        };
        player.pendingEncounterId = encounterId;
        resolveEncounter(match, match.encounters[encounterId]!);
      }

      return {
        match,
        logs: [`已移动至 ${targetCity.name}。`, ...state.logs].slice(0, 8)
      };
    }),
  startSearch: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const city = match.cities[player.cityId]!;
      if (city.exhausted) {
        return {
          ...state,
          logs: [`${city.name} 资源已枯竭。`, ...state.logs].slice(0, 8)
        };
      }
      const loot = resolveSearchLoot(city.danger, city.resourcePool, Date.now());
      if (loot.goodsAdded) {
        player.inventory.normalGoods.push(loot.goodsAdded);
      }
      if (loot.tacticalItem) {
        player.inventory.tacticalItems.push(loot.tacticalItem);
      }
      if (loot.starDelta) {
        player.inventory.stars += loot.starDelta;
      }
      city.resourcePool = Math.max(0, city.resourcePool - 1);
      city.exhausted = city.resourcePool === 0;

      return {
        match,
        logs: [`在 ${city.name} 完成一次搜索。`, ...state.logs].slice(0, 8)
      };
    }),
  toggleAmbush: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      player.ambushing = !player.ambushing;
      return {
        match,
        logs: [player.ambushing ? "已进入蹲守状态。" : "已取消蹲守。", ...state.logs].slice(0, 8)
      };
    }),
  useStar: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      if (player.inventory.stars <= 0) {
        return state;
      }
      const general = GENERALS[(Date.now() + player.inventory.stars) % GENERALS.length]!;
      player.squad = addGeneralToSquad(player.squad, instantiateGeneral(general, "star", Date.now()));
      player.inventory.stars -= 1;
      return {
        match,
        logs: [`消耗将星招募了 ${general.name}。`, ...state.logs].slice(0, 8)
      };
    }),
  buyStar: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const city = match.cities[player.cityId]!;
      if (!city.isBlackMarket) {
        return state;
      }
      const price = calculateBlackMarketStarPrice(player.inventory.blackMarketBuys);
      if (totalGoodsValue(player.inventory.normalGoods) < price) {
        return {
          ...state,
          logs: [`普通物资价值不足 ${price}，无法购买将星。`, ...state.logs].slice(0, 8)
        };
      }
      player.inventory.stars += 1;
      player.inventory.blackMarketBuys += 1;
      player.inventory.normalGoods = [];
      return {
        match,
        logs: [`在黑市花费约 ${price} 价值的物资换得 1 枚将星。`, ...state.logs].slice(0, 8)
      };
    }),
  startExtraction: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const city = match.cities[player.cityId]!;
      if (!city.isExtractionPoint) {
        return state;
      }
      const gainedGold = totalGoodsValue(player.inventory.normalGoods);
      player.squad = { deployedSlots: [null, null, null, null, null], bench: [] };
      player.inventory.normalGoods = [];
      player.inventory.stars = 0;
      player.settlement = {
        outcome: "extracted",
        exportedGold: gainedGold,
        summary: "成功撤离，物资已折算为局外金币。"
      };
      return {
        match,
        profile: { ...state.profile, gold: state.profile.gold + gainedGold },
        logs: [`撤离成功，获得 ${gainedGold} 金币。`, ...state.logs].slice(0, 8)
      };
    }),
  chooseLoot: (choice) =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const encounter = Object.values(match.encounters).find(
        (item) => item.lootWinnerId === state.viewerId && item.status === "loot_pending"
      );
      if (!encounter || !encounter.lootLoserId) {
        return state;
      }
      const loser = match.players[encounter.lootLoserId]!;
      if (choice === "goods") {
        player.inventory.normalGoods = [...player.inventory.normalGoods, ...loser.inventory.normalGoods];
        loser.inventory.normalGoods = [];
      } else {
        const looted = loser.squad.deployedSlots.find(Boolean);
        if (looted) {
          player.squad = addGeneralToSquad(player.squad, { ...looted, instanceId: `${looted.templateId}-${Date.now()}`, source: "loot" });
          loser.squad.deployedSlots = loser.squad.deployedSlots.map((slot) => (slot?.instanceId === looted.instanceId ? null : slot));
        }
      }
      encounter.status = "resolved";
      player.pendingLootEncounterId = undefined;
      return {
        match,
        logs: [choice === "goods" ? "已掠夺对手的普通物资。" : "已掠夺对手 1 名武将。", ...state.logs].slice(0, 8)
      };
    }),
  useHealingPotion: () =>
    set((state) => {
      const match = structuredClone(state.match);
      const player = match.players[state.viewerId]!;
      const potion = player.inventory.tacticalItems.find((item) => item.itemId === "healing_potion");
      if (!potion || player.inCombat) {
        return state;
      }
      potion.quantity -= 1;
      player.health = player.maxHealth;
      player.inventory.tacticalItems = player.inventory.tacticalItems.filter((item) => item.quantity > 0);
      return {
        match,
        logs: ["已使用血瓶，恢复全局生命值。", ...state.logs].slice(0, 8)
      };
    })
}));

export function useViewer() {
  return useDemoStore((state) => state.match.players[state.viewerId] as PlayerRuntimeState);
}
