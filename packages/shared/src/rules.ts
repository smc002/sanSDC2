import type {
  BookConfig,
  GeneralConfig,
  GeneralInstance,
  GoodStack,
  InventoryState,
  PriceCurveConfig,
  SearchLootResult,
  SquadState,
} from "./domain";

const DEFAULT_ENTRY_COSTS: [number, number, number] = [100, 250, 600];

export function calculateLoadoutEntryCost(
  selectedBookIds: string[],
  priceCurve?: Partial<PriceCurveConfig>,
): number {
  const costs = priceCurve?.loadoutBookCosts ?? DEFAULT_ENTRY_COSTS;
  return selectedBookIds.slice(0, 3).reduce((sum, _, index) => sum + costs[index], 0);
}

export function getStarMultiplier(stars: number): number {
  return 1 + Math.max(0, stars - 1) * 0.1;
}

export function instantiateGeneral(
  config: GeneralConfig,
  source: GeneralInstance["source"],
  seed: number,
): GeneralInstance {
  return {
    instanceId: `${config.id}-${seed}`,
    templateId: config.id,
    name: config.name,
    faction: config.faction,
    role: config.role,
    attack: config.attack,
    speed: config.speed,
    tactic: config.tactic,
    skill: config.skill,
    stars: 1,
    rerollRemaining: source === "initial" ? 1 : 0,
    source,
  };
}

function boostStats(general: GeneralInstance, nextStars: number): GeneralInstance {
  const baseFactor = getStarMultiplier(general.stars);
  const nextFactor = getStarMultiplier(nextStars);

  return {
    ...general,
    stars: nextStars,
    attack: Math.round((general.attack / baseFactor) * nextFactor),
    speed: Math.round((general.speed / baseFactor) * nextFactor),
    tactic: Math.round((general.tactic / baseFactor) * nextFactor),
  };
}

export function addGeneralToSquad(squad: SquadState, incoming: GeneralInstance): SquadState {
  const deployed = [...squad.deployedSlots];
  const bench = [...squad.bench];
  const all = [...deployed.filter((slot): slot is GeneralInstance => Boolean(slot)), ...bench];
  const duplicate = all.find((general) => general.templateId === incoming.templateId && general.stars < 5);

  if (duplicate) {
    const upgraded = boostStats(duplicate, duplicate.stars + 1);
    return {
      deployedSlots: deployed.map((slot) => (slot?.instanceId === duplicate.instanceId ? upgraded : slot)),
      bench: bench.map((general) => (general.instanceId === duplicate.instanceId ? upgraded : general)),
    };
  }

  const firstEmptySlot = deployed.findIndex((slot) => slot === null);
  if (firstEmptySlot >= 0) {
    deployed[firstEmptySlot] = incoming;
    return { deployedSlots: deployed, bench };
  }

  return { deployedSlots: deployed, bench: [...bench, incoming] };
}

export function estimateGeneralPower(general: GeneralInstance): number {
  return general.attack * 1.15 + general.speed * 0.95 + general.tactic * 1.1 + general.stars * 12;
}

export function estimateSquadPower(squad: SquadState, books: BookConfig[]): number {
  const squadPower = squad.deployedSlots
    .filter((slot): slot is GeneralInstance => Boolean(slot))
    .reduce((sum, general) => sum + estimateGeneralPower(general), 0);
  return Math.round(squadPower + books.reduce((sum, book) => sum + book.powerBonus, 0));
}

export function calculateBlackMarketStarPrice(
  buyCount: number,
  priceCurve?: Partial<PriceCurveConfig>,
): number {
  const base = priceCurve?.blackMarketBasePrice ?? 80;
  const growth = priceCurve?.blackMarketGrowth ?? 1.7;
  return Math.round(base * Math.pow(growth, buyCount));
}

export function totalGoodsValue(goods: GoodStack[]): number {
  return goods.reduce((sum, stack) => sum + stack.quantity * stack.unitValue, 0);
}

export function totalInventorySlots(inventory: InventoryState): number {
  const goodsSlots = inventory.normalGoods.reduce((sum, stack) => sum + stack.quantity, 0);
  const itemSlots = inventory.tacticalItems.reduce((sum, stack) => sum + stack.quantity, 0);
  return goodsSlots + itemSlots + inventory.stars;
}

export function addGoodsStack(inventory: InventoryState, incoming: GoodStack): InventoryState {
  const normalGoods = [...inventory.normalGoods];
  const existing = normalGoods.find((stack) => stack.itemId === incoming.itemId && stack.unitValue === incoming.unitValue);
  if (existing) {
    existing.quantity += incoming.quantity;
  } else {
    normalGoods.push({ ...incoming });
  }
  return { ...inventory, normalGoods };
}

export function ensureInventoryCapacity(
  inventory: InventoryState,
): { inventory: InventoryState; dropped?: GoodStack } {
  const overflow = totalInventorySlots(inventory) - inventory.capacity;
  if (overflow <= 0) {
    return { inventory };
  }

  const cheapest = [...inventory.normalGoods].sort((a, b) => a.unitValue - b.unitValue)[0];
  if (!cheapest) {
    return { inventory };
  }

  const removeCount = Math.min(overflow, cheapest.quantity);
  return {
    inventory: {
      ...inventory,
      normalGoods: inventory.normalGoods
        .map((stack) =>
          stack.itemId === cheapest.itemId ? { ...stack, quantity: stack.quantity - removeCount } : stack,
        )
        .filter((stack) => stack.quantity > 0),
    },
    dropped: {
      itemId: cheapest.itemId,
      name: cheapest.name,
      quantity: removeCount,
      unitValue: cheapest.unitValue,
    },
  };
}

export function consumeGoodsValue(
  inventory: InventoryState,
  targetValue: number,
): { inventory: InventoryState; spentValue: number } {
  let remaining = targetValue;
  const normalGoods = inventory.normalGoods.map((stack) => ({ ...stack })).sort((a, b) => b.unitValue - a.unitValue);

  for (const stack of normalGoods) {
    if (remaining <= 0) {
      break;
    }
    const totalValue = stack.quantity * stack.unitValue;
    if (totalValue <= remaining) {
      remaining -= totalValue;
      stack.quantity = 0;
      continue;
    }
    const consumeCount = Math.ceil(remaining / stack.unitValue);
    stack.quantity -= consumeCount;
    remaining = 0;
  }

  return {
    inventory: {
      ...inventory,
      normalGoods: normalGoods.filter((stack) => stack.quantity > 0),
    },
    spentValue: targetValue - remaining,
  };
}

export function resolveSearchLoot(
  cityDanger: 1 | 2 | 3,
  remainingPool: number,
  seed: number,
): SearchLootResult {
  if (remainingPool <= 0) {
    return { cityExhausted: true };
  }

  const roll = (seed + cityDanger * 11) % 100;

  if (roll < 16 + cityDanger * 3) {
    return { starDelta: 1 };
  }

  if (roll > 84) {
    return {
      tacticalItem: {
        itemId: roll % 2 === 0 ? "scout" : "haste_potion",
        name: roll % 2 === 0 ? "侦察兵" : "加速药水",
        quantity: 1,
      },
    };
  }

  return {
    goodsAdded: {
      itemId: cityDanger === 3 ? "jade" : cityDanger === 2 ? "grain" : "cloth",
      name: cityDanger === 3 ? "和田玉" : cityDanger === 2 ? "军粮" : "布匹",
      quantity: 1,
      unitValue: cityDanger === 3 ? 90 : cityDanger === 2 ? 45 : 20,
    },
  };
}
