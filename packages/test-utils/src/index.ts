import { BOOKS, CITIES, DEMO_START_CITY_ID, GENERALS } from "@sdc/content";
import { instantiateGeneral } from "@sdc/shared";
import type { InventoryState, PlayerRuntimeState, ProfileState, SquadState } from "@sdc/shared";

export function createFixtureProfile(overrides?: Partial<ProfileState>): ProfileState {
  return {
    playerId: "player-fixture",
    name: "测试校尉",
    gold: 1200,
    ownedBookIds: BOOKS.slice(0, 4).map((book) => book.id),
    selectedBookIds: [BOOKS[0]!.id],
    ...overrides
  };
}

export function createFixtureSquad(): SquadState {
  return {
    deployedSlots: [
      instantiateGeneral(GENERALS[0]!, "initial", 1),
      instantiateGeneral(GENERALS[1]!, "initial", 2),
      null,
      null,
      null
    ],
    bench: [instantiateGeneral(GENERALS[2]!, "star", 3)]
  };
}

export function createFixtureInventory(): InventoryState {
  return {
    normalGoods: [{ itemId: "cloth", name: "布匹", quantity: 2, unitValue: 20 }],
    tacticalItems: [{ itemId: "healing_potion", name: "血瓶", quantity: 1 }],
    stars: 1,
    carriedBookIds: [BOOKS[0]!.id],
    capacity: 10,
    blackMarketBuys: 0
  };
}

export function createFixturePlayer(overrides?: Partial<PlayerRuntimeState>): PlayerRuntimeState {
  return {
    playerId: "player-fixture",
    name: "测试校尉",
    health: 100,
    maxHealth: 100,
    cityId: DEMO_START_CITY_ID,
    action: null,
    ambushing: false,
    inCombat: false,
    escapesRemaining: 2,
    alive: true,
    squad: createFixtureSquad(),
    inventory: createFixtureInventory(),
    ...overrides
  };
}

export function createCityMap() {
  return Object.fromEntries(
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
        occupants: []
      }
    ])
  );
}
